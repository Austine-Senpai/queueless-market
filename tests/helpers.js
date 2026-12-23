import { submitOrder } from "../src/logic/marketRules.js";

export const NOW = new Date(2027, 0, 11, 12, 0).getTime();
export const minutes = (count) => count * 60 * 1000;

export const customer = { id: "c1", name: "Test Customer", role: "customer" };
export const otherCustomer = { id: "c2", name: "Other Customer", role: "customer" };
export const vendor = { id: "v1", name: "Test Vendor", role: "vendor" };
export const otherVendor = { id: "v2", name: "Other Vendor", role: "vendor" };

const item = (id, name, price) => ({
  id, stallId: "s1", name, unit: "per kg", price, available: true,
});

export function makeMarket() {
  return {
    users: [customer, otherCustomer, vendor, otherVendor],
    stalls: [
      { id: "s1", ownerId: "v1", name: "Test Stall", isOpen: true },
      { id: "s2", ownerId: "v2", name: "Other Stall", isOpen: true },
    ],
    items: [
      item("rice", "Rice", 2000),
      item("beans", "Beans", 1500),
      item("yam", "Yam", 3000),
      item("tomato", "Tomatoes", 1000),
      item("pepper", "Pepper", 500),
      item("onion", "Onions", 800),
      item("plantain", "Plantain", 1200),
    ],
    orders: [],
    outbox: [],
    nextOrderNumber: 1001,
  };
}

// Five items from one stall: 2x2000 + 1500 + 3000 + 2x1000 + 500 = 11,000
export function makeRequest(changes = {}) {
  return {
    requestId: "request-1",
    customerId: "c1",
    stallId: "s1",
    lines: [
      { itemId: "rice", quantity: 2, priceSeen: 2000 },
      { itemId: "beans", quantity: 1, priceSeen: 1500 },
      { itemId: "yam", quantity: 1, priceSeen: 3000 },
      { itemId: "tomato", quantity: 2, priceSeen: 1000 },
      { itemId: "pepper", quantity: 1, priceSeen: 500 },
    ],
    collectAt: NOW + minutes(60),
    noReplyChoice: "KEEP_AVAILABLE",
    ...changes,
  };
}

export function makeOrder(changes) {
  return submitOrder(makeMarket(), makeRequest(changes), NOW).order;
}

// The brief's scenario: yam and tomatoes run out, and only yam gets a
// substitute (plantain at 1,200).
export const twoUnavailable = {
  "line-1": { available: true },
  "line-2": { available: true },
  "line-3": {
    available: false,
    substitute: { id: "plantain", name: "Plantain", unit: "per bunch", price: 1200 },
  },
  "line-4": { available: false, substitute: null },
  "line-5": { available: true },
};
