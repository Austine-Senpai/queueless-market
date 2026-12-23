// Rules that need the whole market: placing orders, sending orders that were
// saved offline, and applying deadlines to every order.
import { MAX_QUANTITY } from "./validation.js";
import { STATUS, VENDOR_REPLY_MINUTES, applyDeadline } from "./orderRules.js";

const MINUTE = 60 * 1000;

/**
 * Compares a basket with the live catalogue.
 * @param {Array} lines  [{ itemId, quantity, priceSeen }]
 * @returns {Array} One problem per line that changed: { itemId, type, item }
 */
export function findBasketProblems(lines, items) {
  const problems = [];
  for (const line of lines) {
    const item = items.find((entry) => entry.id === line.itemId);
    if (!item || !item.available) {
      problems.push({ itemId: line.itemId, type: "unavailable", item });
    } else if (item.price !== line.priceSeen) {
      problems.push({ itemId: line.itemId, type: "price", item });
    }
  }
  return problems;
}

/**
 * Turns a request into an order, or explains why it cannot.
 * request: { requestId, customerId, stallId, lines, collectAt, noReplyChoice }
 */
export function submitOrder(data, request, now) {
  // The same request may arrive twice (double tap, or a retry after a bad
  // connection). Return the order we already made instead of a second one.
  const existing = data.orders.find((order) => order.requestId === request.requestId);
  if (existing) return { ok: true, data, order: existing };

  const stall = data.stalls.find((entry) => entry.id === request.stallId);
  const customer = data.users.find((entry) => entry.id === request.customerId);

  if (!stall || !customer) return { ok: false, error: "This stall is no longer available." };
  if (!stall.isOpen) {
    return { ok: false, error: `${stall.name} is not taking orders right now.` };
  }
  if (request.lines.length === 0) return { ok: false, error: "Your basket is empty." };

  const badQuantity = request.lines.some(
    ({ quantity }) => !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY
  );
  if (badQuantity) {
    return { ok: false, error: `Each quantity must be from 1 to ${MAX_QUANTITY}.` };
  }
  if (request.collectAt <= now) {
    return { ok: false, error: "Your collection time has passed. Choose a new one." };
  }
  const stallItems = data.items.filter((item) => item.stallId === stall.id);
  if (findBasketProblems(request.lines, stallItems).length > 0) {
    return {
      ok: false,
      error: "Prices or availability changed. Review your basket before ordering.",
    };
  }

  const order = {
    id: `order-${data.nextOrderNumber}`,
    number: data.nextOrderNumber,
    requestId: request.requestId,
    stallId: stall.id,
    stallName: stall.name,
    customerId: customer.id,
    customerName: customer.name,
    status: STATUS.PLACED,
    noReplyChoice: request.noReplyChoice,
    collectAt: request.collectAt,
    placedAt: now,
    vendorReplyBy: now + VENDOR_REPLY_MINUTES * MINUTE,
    customerReplyBy: null,
    holdUntil: null,
    // Names and prices are copied, so editing the catalogue later
    // cannot change an order that already exists.
    lines: request.lines.map((line, index) => {
      const item = stallItems.find((entry) => entry.id === line.itemId);
      return {
        id: `line-${index + 1}`,
        itemId: item.id,
        name: item.name,
        unit: item.unit,
        unitPrice: item.price,
        isCooked: Boolean(item.isCooked),
        quantity: line.quantity,
        available: true,
        substitute: null,
      };
    }),
    history: [{ status: STATUS.PLACED, by: "customer", at: now, note: "" }],
  };

  return {
    ok: true,
    order,
    data: {
      ...data,
      orders: [order, ...data.orders],
      nextOrderNumber: data.nextOrderNumber + 1,
    },
  };
}

// Sends the orders one customer saved while offline, oldest first. Ones that
// can no longer be placed stay saved with the reason, so the customer decides.
export function sendOutbox(data, customerId, now) {
  let next = { ...data, outbox: [] };
  for (const request of data.outbox) {
    // Skip other people's orders, and any already refused once: only the
    // customer may decide to try those again.
    if (request.customerId !== customerId || request.problem) {
      next = { ...next, outbox: [...next.outbox, request] };
      continue;
    }
    const result = submitOrder(next, request, now);
    if (result.ok) {
      next = result.data;
    } else {
      next = { ...next, outbox: [...next.outbox, { ...request, problem: result.error }] };
    }
  }
  return next;
}

// Returns the same data object when nothing expired, so React can skip work.
export function applyAllDeadlines(data, now) {
  const orders = data.orders.map((order) => applyDeadline(order, now));
  const changed = orders.some((order, index) => order !== data.orders[index]);
  return changed ? { ...data, orders } : data;
}
