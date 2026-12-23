import { createContext, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSampleData } from "../data/sampleData";
import { applyAllDeadlines, sendOutbox, submitOrder } from "../logic/marketRules";
import { getRoleInOrder } from "../logic/orderRules";
import { MAX_QUANTITY } from "../logic/validation";

const MarketContext = createContext(null);

const STORAGE_KEY = "queueless-market";
const TICK = 5000; // how often deadlines are checked
const NETWORK_DELAY = 400; // simulated time for a request to reach the market

const OFFLINE = {
  ok: false,
  error: "You are offline. Nothing was changed. Reconnect and try again.",
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const makeId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const getNow = (data) => Date.now() + (data?.skippedMinutes ?? 0) * 60000;
const isOnlineIn = (data) => !data.offlineUserIds.includes(data.signedInUserId);

export function MarketProvider({ children }) {
  const [data, setData] = useState(null); // null until storage has been read
  const [now, setNow] = useState(Date.now());
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);

  // Always holds the newest data, so two quick taps cannot both work from
  // the same old copy while React is still rendering.
  const latest = useRef(null);

  function update(next) {
    if (next === latest.current) return;
    latest.current = next;
    setData(next);
  }

  // ---------- Loading and saving ----------

  function open(saved) {
    try {
      update(saved ? JSON.parse(saved) : createSampleData(Date.now()));
      setLoadError(false);
      tick(); // settle anything that expired while the app was closed
    } catch {
      setLoadError(true); // the saved text is damaged
    }
  }

  function load() {
    return AsyncStorage.getItem(STORAGE_KEY).then(open, () => setLoadError(true));
  }

  // Runs once, when the app opens.
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!data) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).then(
      () => setSaveError(false),
      () => setSaveError(true)
    );
  }, [data]);

  // ---------- Clock ----------

  useEffect(() => {
    const timer = setInterval(tick, TICK);
    return () => clearInterval(timer);
    // One timer is enough: tick reads the newest data from `latest`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Moves the clock on and settles every deadline that has passed.
  function tick() {
    if (!latest.current) return null;
    const time = getNow(latest.current);
    setNow(time);
    // This part plays the market server, which keeps time for everyone.
    update(applyAllDeadlines(latest.current, time));
    return time;
  }

  // ---------- People ----------

  function signIn(phone, pin) {
    const user = latest.current.users.find(
      (item) => item.phone === phone.trim() && item.pin === pin
    );
    if (!user) return { ok: false, error: "That phone number and PIN do not match." };
    update({ ...latest.current, signedInUserId: user.id });
    return { ok: true };
  }

  function signOut() {
    update({ ...latest.current, signedInUserId: null });
  }

  async function register(form) {
    return send((current) => {
      const phone = form.phone.trim();
      if (current.users.some((item) => item.phone === phone)) {
        return { ok: false, error: "This phone number already has an account. Sign in instead." };
      }
      const user = {
        id: makeId("user"),
        name: form.name.trim(),
        phone,
        pin: form.pin,
        role: form.role,
      };
      return {
        ok: true,
        data: { ...current, users: [...current.users, user], signedInUserId: user.id },
      };
    });
  }

  // ---------- Talking to the (simulated) market server ----------

  // Every change another person depends on goes through here. `change` gets
  // the newest data and the time, and returns { ok, data } or { ok, error }.
  async function send(change) {
    if (!isOnlineIn(latest.current)) return OFFLINE;
    await wait(NETWORK_DELAY);
    if (!isOnlineIn(latest.current)) return OFFLINE; // dropped while sending

    // Settle deadlines first, so nobody can answer an order that has expired.
    const time = tick();
    const result = change(latest.current, time);
    if (result.ok) update(result.data);
    return result;
  }

  function getUser(current) {
    return current.users.find((item) => item.id === current.signedInUserId);
  }

  function getOwnStall(current) {
    const user = getUser(current);
    return user && current.stalls.find((item) => item.ownerId === user.id);
  }

  // ---------- Vendor: stall and catalogue ----------

  function saveStall(form) {
    return send((current) => {
      const user = getUser(current);
      if (user?.role !== "vendor") return { ok: false, error: "Only vendors can edit a stall." };
      const details = {
        name: form.name.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        hours: form.hours.trim(),
      };
      const stall = getOwnStall(current);
      const stalls = stall
        ? current.stalls.map((item) => (item.id === stall.id ? { ...item, ...details } : item))
        : [...current.stalls, { id: makeId("stall"), ownerId: user.id, isOpen: false, ...details }];
      return { ok: true, data: { ...current, stalls } };
    });
  }

  function setStallOpen(isOpen) {
    return send((current) => {
      const stall = getOwnStall(current);
      if (!stall) return { ok: false, error: "Create your stall first." };
      return {
        ok: true,
        data: {
          ...current,
          stalls: current.stalls.map((item) =>
            item.id === stall.id ? { ...item, isOpen } : item
          ),
        },
      };
    });
  }

  // Pass itemId to edit an item, or null to add one.
  function saveItem(itemId, changes) {
    return send((current) => {
      const stall = getOwnStall(current);
      if (!stall) return { ok: false, error: "Create your stall first." };
      if (!itemId) {
        const item = { id: makeId("item"), stallId: stall.id, available: true, ...changes };
        return { ok: true, data: { ...current, items: [...current.items, item] } };
      }
      const items = current.items.map((item) =>
        item.id === itemId && item.stallId === stall.id ? { ...item, ...changes } : item
      );
      return { ok: true, data: { ...current, items } };
    });
  }

  function removeItem(itemId) {
    return send((current) => {
      const stall = getOwnStall(current);
      const items = current.items.filter(
        (item) => !(item.id === itemId && item.stallId === stall?.id)
      );
      return { ok: true, data: { ...current, items } };
    });
  }

  // ---------- Customer: basket ----------

  // The basket lives on this phone, so it works offline.
  function setBasket(stallId, lines) {
    const current = latest.current;
    const userId = current.signedInUserId;
    const mine = { ...current.baskets[userId] };
    if (lines.length > 0) mine[stallId] = lines;
    else delete mine[stallId];
    update({ ...current, baskets: { ...current.baskets, [userId]: mine } });
  }

  function getBasket(stallId) {
    const { baskets, signedInUserId } = latest.current;
    return baskets[signedInUserId]?.[stallId] ?? [];
  }

  function setQuantity(item, quantity) {
    const lines = getBasket(item.stallId);
    const safe = Math.min(Math.max(quantity, 0), MAX_QUANTITY);
    if (safe === 0) {
      setBasket(item.stallId, lines.filter((line) => line.itemId !== item.id));
    } else if (lines.some((line) => line.itemId === item.id)) {
      setBasket(
        item.stallId,
        lines.map((line) => (line.itemId === item.id ? { ...line, quantity: safe } : line))
      );
    } else {
      setBasket(item.stallId, [
        ...lines,
        { itemId: item.id, quantity: safe, priceSeen: item.price },
      ]);
    }
  }

  // The customer has seen the changes: take the new prices and drop what is gone.
  function acceptBasketChanges(stallId) {
    const { items } = latest.current;
    const lines = getBasket(stallId).flatMap((line) => {
      const item = items.find((entry) => entry.id === line.itemId);
      return item?.available ? [{ ...line, priceSeen: item.price }] : [];
    });
    setBasket(stallId, lines);
  }

  // ---------- Customer: placing orders ----------

  async function placeOrder({ requestId, stallId, collectInMinutes, noReplyChoice }) {
    const current = latest.current;
    const request = {
      requestId,
      stallId,
      customerId: current.signedInUserId,
      lines: getBasket(stallId),
      collectAt: getNow(current) + collectInMinutes * 60000,
      noReplyChoice,
    };

    if (!isOnlineIn(current)) {
      const alreadySaved = current.outbox.some((item) => item.requestId === requestId);
      if (!alreadySaved) {
        update({
          ...current,
          outbox: [...current.outbox, { ...request, savedAt: getNow(current), problem: null }],
        });
        setBasket(stallId, []);
      }
      return { ok: true, savedOffline: true };
    }

    const result = await send((newest, time) => submitOrder(newest, request, time));
    if (result.ok) setBasket(stallId, []);
    return result;
  }

  // Puts a saved order back in the basket so the customer can review it.
  function returnToBasket(requestId) {
    const request = latest.current.outbox.find((item) => item.requestId === requestId);
    if (!request) return;
    discardSaved(requestId);
    const inBasket = getBasket(request.stallId);
    const missing = request.lines.filter(
      (line) => !inBasket.some((item) => item.itemId === line.itemId)
    );
    setBasket(request.stallId, [...inBasket, ...missing]);
  }

  function discardSaved(requestId) {
    const current = latest.current;
    update({
      ...current,
      outbox: current.outbox.filter((item) => item.requestId !== requestId),
    });
  }

  // ---------- Changing an order ----------

  /**
   * Runs one rule from orderRules.js on an order, after checking that the
   * signed-in person really is the customer or vendor in it.
   */
  function changeOrder(orderId, requiredRole, rule) {
    return send((current, time) => {
      const order = current.orders.find((item) => item.id === orderId);
      if (getRoleInOrder(getUser(current), order, current.stalls) !== requiredRole) {
        return { ok: false, error: "You are not allowed to change this order." };
      }
      const result = rule(order, time);
      if (!result.ok) return result;

      // Anything the vendor just said has run out is hidden from other customers too.
      const goneIds = result.order.lines
        .filter((line, index) => !line.available && order.lines[index].available)
        .map((line) => line.itemId);
      return {
        ok: true,
        data: {
          ...current,
          orders: current.orders.map((item) => (item.id === orderId ? result.order : item)),
          items: current.items.map((item) =>
            goneIds.includes(item.id) ? { ...item, available: false, runningLow: false } : item
          ),
        },
      };
    });
  }

  // ---------- Demo tools ----------

  function setOnline(isOnline) {
    const current = latest.current;
    const userId = current.signedInUserId;
    const others = current.offlineUserIds.filter((id) => id !== userId);
    if (!isOnline) {
      update({ ...current, offlineUserIds: [...others, userId] });
      return;
    }
    update(sendOutbox({ ...current, offlineUserIds: others }, userId, getNow(current)));
  }

  function skipTime(minutes) {
    update({
      ...latest.current,
      skippedMinutes: latest.current.skippedMinutes + minutes,
    });
    tick();
  }

  function resetData() {
    setLoadError(false);
    setNow(Date.now());
    update(createSampleData(Date.now()));
  }

  // ---------- What screens can use ----------

  const user = data ? getUser(data) : null;

  return (
    <MarketContext.Provider
      value={{
        isLoading: !data && !loadError,
        loadError,
        saveError,
        now,
        user,
        ownStall: data ? getOwnStall(data) : null,
        stalls: data?.stalls ?? [],
        items: data?.items ?? [],
        orders: data?.orders ?? [],
        outbox: (user && data.outbox.filter((item) => item.customerId === user.id)) || [],
        baskets: (user && data.baskets[user.id]) || {},
        isOnline: data ? isOnlineIn(data) : true,
        skippedMinutes: data?.skippedMinutes ?? 0,
        retryLoad: load,
        signIn,
        signOut,
        register,
        saveStall,
        setStallOpen,
        saveItem,
        removeItem,
        setQuantity,
        acceptBasketChanges,
        placeOrder,
        returnToBasket,
        discardSaved,
        changeOrder,
        setOnline,
        skipTime,
        resetData,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
}

export function useMarket() {
  const value = useContext(MarketContext);
  if (!value) throw new Error("useMarket must be used inside <MarketProvider>");
  return value;
}
