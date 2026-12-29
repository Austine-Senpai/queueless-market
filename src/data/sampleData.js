// Made-up people, stalls and phone numbers. None of this is real customer data.
import { NO_REPLY } from "../logic/orderRules.js";
import { submitOrder } from "../logic/marketRules.js";

const HOUR = 60 * 60 * 1000;

function makeItems(stallId, rows, isCooked = false) {
  return rows.map(([name, unit, price, available = true], index) => ({
    id: `${stallId}-item-${index + 1}`,
    stallId,
    name,
    unit,
    price,
    available,
    runningLow: false,
    isCooked,
  }));
}

// Shown on the sign-in screen so a marker can try each role.
export const DEMO_ACCOUNTS = [
  { id: "user-1", name: "Tola Sample", phone: "08000000001", pin: "1111", role: "customer" },
  { id: "user-2", name: "Musa Sample", phone: "08000000002", pin: "2222", role: "customer" },
  { id: "user-3", name: "Green Basket Owner", phone: "08000000003", pin: "3333", role: "vendor" },
  { id: "user-4", name: "Iya Pot Owner", phone: "08000000004", pin: "4444", role: "vendor" },
  { id: "user-5", name: "Corner Store Owner", phone: "08000000005", pin: "5555", role: "vendor" },
];

// A fresh copy of the starting data. One five-item order is already waiting
// for Green Basket, so the brief's main scenario can be shown straight away.
export function createSampleData(now) {
  const data = {
    version: 1,
    users: DEMO_ACCOUNTS,
    stalls: [
      { id: "stall-1", ownerId: "user-3", name: "Green Basket", description: "Fresh vegetables, tubers and fruit", location: "Line B, Stall 14", hours: "7 am to 6 pm", isOpen: true },
      { id: "stall-2", ownerId: "user-4", name: "Iya Pot Kitchen", description: "Hot meals and soups by the plate", location: "Food court, Stall 3", hours: "10 am to 8 pm", isOpen: true },
      { id: "stall-3", ownerId: "user-5", name: "Corner Dry Store", description: "Rice, beans, garri and spices", location: "Line D, Stall 2", hours: "8 am to 5 pm", isOpen: false },
    ],
    items: [
      ...makeItems("stall-1", [
        ["Tomatoes", "per small basket", 3500],
        ["Fresh pepper", "per cup", 800],
        ["Onions", "per kg", 1800],
        ["Yam", "per tuber", 4500],
        ["Ugu leaves", "per bunch", 500],
        ["Sweet potato", "per kg", 1500],
        ["Ripe plantain", "per bunch", 3000],
        ["Spinach", "per bunch", 600],
        ["Garden eggs", "per cup", 700, false],
      ]),
      ...makeItems("stall-2", [
        ["Jollof rice", "per plate", 2000],
        ["Fried rice", "per plate", 2200],
        ["Egusi soup", "per bowl", 2500],
        ["Pounded yam", "per wrap", 900],
        ["Moi moi", "per wrap", 700],
      ], true),
      ...makeItems("stall-3", [
        ["Local rice", "per kg", 1900],
        ["Brown beans", "per kg", 2100],
        ["White garri", "per paint bucket", 3200],
      ]),
    ],
    orders: [],
    baskets: {}, // { userId: { stallId: [{ itemId, quantity, priceSeen }] } }
    outbox: [], // orders saved while offline
    nextOrderNumber: 1001,
    signedInUserId: null,
    offlineUserIds: [], // people whose phone is pretending to be offline
    skippedMinutes: 0, // simulated clock, used to demonstrate deadlines
  };

  return submitOrder(
    data,
    {
      requestId: "sample-order",
      customerId: "user-1",
      stallId: "stall-1",
      lines: [
        { itemId: "stall-1-item-1", quantity: 1, priceSeen: 3500 },
        { itemId: "stall-1-item-2", quantity: 2, priceSeen: 800 },
        { itemId: "stall-1-item-3", quantity: 1, priceSeen: 1800 },
        { itemId: "stall-1-item-4", quantity: 2, priceSeen: 4500 },
        { itemId: "stall-1-item-5", quantity: 3, priceSeen: 500 },
      ],
      collectAt: now + HOUR,
      noReplyChoice: NO_REPLY.KEEP_AVAILABLE,
    },
    now
  ).data;
}
