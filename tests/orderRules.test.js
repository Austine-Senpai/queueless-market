import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advanceOrder, applyDeadline, cancelOrder, getOriginalTotal, getRoleInOrder,
  getTotal, markNotCollected, rejectOrder, replyToChanges, respondToOrder,
} from "../src/logic/orderRules.js";
import {
  NOW, customer, makeMarket, makeOrder, minutes, otherCustomer, otherVendor,
  twoUnavailable, vendor,
} from "./helpers.js";

const changed = (options) => respondToOrder(makeOrder(options), twoUnavailable, NOW).order;

test("total adds price x quantity for every line", () => {
  assert.equal(getTotal(makeOrder()), 11000);
});

test("accepting everything confirms the order at the same total", () => {
  const { order } = respondToOrder(makeOrder(), {}, NOW);
  assert.equal(order.status, "CONFIRMED");
  assert.equal(getTotal(order), 11000);
});

test("a proposed substitute costs nothing until the customer accepts it", () => {
  const order = changed();
  assert.equal(order.status, "AWAITING_CUSTOMER");
  assert.equal(getTotal(order), 6000);
  assert.equal(getOriginalTotal(order), 11000);
});

test("accepting the substitute adds its price", () => {
  const { order } = replyToChanges(changed(), { "line-3": "accepted" }, NOW);
  assert.equal(order.status, "CONFIRMED");
  assert.equal(getTotal(order), 7200);
});

test("declining the substitute leaves only the available items", () => {
  const { order } = replyToChanges(changed(), { "line-3": "declined" }, NOW);
  assert.equal(getTotal(order), 6000);
});

test("the customer must decide on every substitute", () => {
  const result = replyToChanges(changed(), {}, NOW);
  assert.equal(result.ok, false);
});

test("no reply + keep available: continues, substitute declined, total is lower", () => {
  const order = applyDeadline(changed(), NOW + minutes(10));
  assert.equal(order.status, "CONFIRMED");
  assert.equal(order.lines[2].substitute.decision, "declined");
  assert.equal(getTotal(order), 6000);
});

test("no reply + cancel all: the whole order expires", () => {
  const order = applyDeadline(changed({ noReplyChoice: "CANCEL_ALL" }), NOW + minutes(10));
  assert.equal(order.status, "EXPIRED");
});

test("customer deadline boundary: open one millisecond before, settled on time", () => {
  const order = changed();
  assert.equal(applyDeadline(order, NOW + minutes(10) - 1), order);
  assert.notEqual(applyDeadline(order, NOW + minutes(10)), order);
});

test("vendor deadline: an unanswered order expires after 10 minutes", () => {
  const order = makeOrder();
  assert.equal(applyDeadline(order, NOW + minutes(10) - 1).status, "PLACED");
  assert.equal(applyDeadline(order, NOW + minutes(10)).status, "EXPIRED");
});

test("an expired order cannot be answered late", () => {
  const order = applyDeadline(makeOrder(), NOW + minutes(11));
  assert.equal(respondToOrder(order, {}, NOW + minutes(11)).ok, false);
});

test("a vendor cannot send back an order with nothing in it", () => {
  const nothing = Object.fromEntries(
    makeOrder().lines.map((line) => [line.id, { available: false, substitute: null }])
  );
  assert.equal(respondToOrder(makeOrder(), nothing, NOW).ok, false);
});

test("rejecting needs a reason", () => {
  assert.equal(rejectOrder(makeOrder(), " ", NOW).ok, false);
  assert.equal(rejectOrder(makeOrder(), "Closing early", NOW).order.status, "REJECTED");
});

test("a second tap on the same step is refused, not skipped ahead", () => {
  const confirmed = respondToOrder(makeOrder(), {}, NOW).order;
  const preparing = advanceOrder(confirmed, "PREPARING", NOW).order;
  assert.equal(advanceOrder(preparing, "PREPARING", NOW).ok, false);
  assert.equal(advanceOrder(preparing, "COLLECTED", NOW).ok, false);
});

test("customers can cancel until preparation starts; vendors need a reason", () => {
  const confirmed = respondToOrder(makeOrder(), {}, NOW).order;
  const preparing = advanceOrder(confirmed, "PREPARING", NOW).order;
  assert.equal(cancelOrder(confirmed, "customer", "", NOW).order.status, "CANCELLED");
  assert.equal(cancelOrder(preparing, "customer", "", NOW).ok, false);
  assert.equal(cancelOrder(preparing, "vendor", "", NOW).ok, false);
  assert.equal(cancelOrder(preparing, "vendor", "Power cut", NOW).order.status, "CANCELLED");
});

test("a ready order is held 60 minutes after the agreed collection time", () => {
  let order = respondToOrder(makeOrder(), {}, NOW).order;
  order = advanceOrder(order, "PREPARING", NOW).order;
  order = advanceOrder(order, "READY", NOW + minutes(5)).order;
  assert.equal(order.holdUntil, NOW + minutes(120));
  assert.equal(markNotCollected(order, NOW + minutes(119)).ok, false);
  assert.equal(markNotCollected(order, NOW + minutes(120)).order.status, "NOT_COLLECTED");
});

test("only the two people in an order can open it", () => {
  const { stalls } = makeMarket();
  const order = makeOrder();
  assert.equal(getRoleInOrder(customer, order, stalls), "customer");
  assert.equal(getRoleInOrder(vendor, order, stalls), "vendor");
  assert.equal(getRoleInOrder(otherCustomer, order, stalls), null);
  assert.equal(getRoleInOrder(otherVendor, order, stalls), null);
});
