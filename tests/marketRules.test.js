import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyAllDeadlines, findBasketProblems, sendOutbox, submitOrder,
} from "../src/logic/marketRules.js";
import { getTotal } from "../src/logic/orderRules.js";
import { NOW, makeMarket, makeRequest, minutes } from "./helpers.js";

function editItem(market, id, changes) {
  return {
    ...market,
    items: market.items.map((item) => (item.id === id ? { ...item, ...changes } : item)),
  };
}

test("sending the same request twice creates one order", () => {
  const first = submitOrder(makeMarket(), makeRequest(), NOW);
  const second = submitOrder(first.data, makeRequest(), NOW);
  assert.equal(second.order.id, first.order.id);
  assert.equal(second.data.orders.length, 1);
});

test("a later catalogue price change does not touch an existing order", () => {
  const { data } = submitOrder(makeMarket(), makeRequest(), NOW);
  const edited = editItem(data, "rice", { price: 9999 });
  assert.equal(getTotal(edited.orders[0]), 11000);
});

test("a price change before placing blocks the order until it is reviewed", () => {
  const market = editItem(makeMarket(), "rice", { price: 2300 });
  assert.equal(submitOrder(market, makeRequest(), NOW).ok, false);
  const [problem] = findBasketProblems(makeRequest().lines, market.items);
  assert.equal(problem.type, "price");
  assert.equal(problem.item.price, 2300);
});

test("unavailable and deleted items are both reported", () => {
  let market = editItem(makeMarket(), "rice", { available: false });
  market = { ...market, items: market.items.filter((item) => item.id !== "yam") };
  const types = findBasketProblems(makeRequest().lines, market.items).map((p) => p.type);
  assert.deepEqual(types, ["unavailable", "unavailable"]);
});

test("an item that is running low can still be ordered", () => {
  const market = editItem(makeMarket(), "rice", { runningLow: true });
  assert.equal(submitOrder(market, makeRequest(), NOW).ok, true);
});

test("a closed stall takes no orders", () => {
  const market = makeMarket();
  market.stalls[0].isOpen = false;
  assert.equal(submitOrder(market, makeRequest(), NOW).ok, false);
});

test("quantity boundaries: 1 and 50 pass; 0, 51 and 1.5 fail", () => {
  const tryQuantity = (quantity) =>
    submitOrder(
      makeMarket(),
      makeRequest({ lines: [{ itemId: "rice", quantity, priceSeen: 2000 }] }),
      NOW
    ).ok;
  assert.deepEqual([1, 50, 0, 51, 1.5].map(tryQuantity), [true, true, false, false, false]);
});

test("an order saved offline is sent once, and its 15 minutes start on sending", () => {
  const market = { ...makeMarket(), outbox: [makeRequest()] };
  const sent = sendOutbox(market, "c1", NOW + minutes(30));
  assert.equal(sent.outbox.length, 0);
  assert.equal(sent.orders[0].vendorReplyBy, NOW + minutes(45));
  assert.equal(sendOutbox(sent, "c1", NOW + minutes(31)).orders.length, 1);
});

test("an offline order with an old price is held for the customer, not placed", () => {
  const market = editItem({ ...makeMarket(), outbox: [makeRequest()] }, "rice", { price: 2300 });
  const result = sendOutbox(market, "c1", NOW);
  assert.equal(result.orders.length, 0);
  assert.ok(result.outbox[0].problem);
  // Restoring the price must not send it behind the customer's back.
  const restored = editItem(result, "rice", { price: 2000 });
  assert.equal(sendOutbox(restored, "c1", NOW).orders.length, 0);
});

test("reconnecting sends only your own saved orders", () => {
  const market = { ...makeMarket(), outbox: [makeRequest()] };
  assert.equal(sendOutbox(market, "c2", NOW).orders.length, 0);
  assert.equal(sendOutbox(market, "c2", NOW).outbox.length, 1);
});

test("an offline order whose collection time has passed is held", () => {
  const market = { ...makeMarket(), outbox: [makeRequest()] };
  assert.ok(sendOutbox(market, "c1", NOW + minutes(61)).outbox[0].problem);
});

test("nothing expired: the same data object comes back", () => {
  const { data } = submitOrder(makeMarket(), makeRequest(), NOW);
  assert.equal(applyAllDeadlines(data, NOW + minutes(1)), data);
  assert.equal(applyAllDeadlines(data, NOW + minutes(15)).orders[0].status, "EXPIRED");
});
