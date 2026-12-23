// The rules for one order. No screens and no storage in this file: every
// function takes an order plus the current time and returns a result, either
// { ok: true, order } with a changed COPY, or { ok: false, error }.

const MINUTE = 60 * 1000;

// How long each side has to answer (business rules BR-05, BR-07 and BR-12).
export const VENDOR_REPLY_MINUTES = 15;
export const CUSTOMER_REPLY_MINUTES = 10;
export const READY_HOLD_MINUTES = 60;
export const COOKED_HOLD_MINUTES = 30; // cooked food goes cold

export const STATUS = {
  PLACED: "PLACED",
  AWAITING_CUSTOMER: "AWAITING_CUSTOMER",
  CONFIRMED: "CONFIRMED",
  PREPARING: "PREPARING",
  READY: "READY",
  COLLECTED: "COLLECTED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
  NOT_COLLECTED: "NOT_COLLECTED",
};

// Chosen by the customer at checkout, before anything goes wrong.
export const NO_REPLY = {
  KEEP_AVAILABLE: "KEEP_AVAILABLE",
  CANCEL_ALL: "CANCEL_ALL",
};

const CLOSED = [
  STATUS.COLLECTED,
  STATUS.REJECTED,
  STATUS.CANCELLED,
  STATUS.EXPIRED,
  STATUS.NOT_COLLECTED,
];

export function isClosed(order) {
  return CLOSED.includes(order.status);
}

// ---------- Totals ----------

// The only place that decides what a line costs. Every screen uses this.
export function getLineTotal(line) {
  if (line.available) return line.unitPrice * line.quantity;
  if (line.substitute?.decision === "accepted") {
    return line.substitute.unitPrice * line.quantity;
  }
  return 0; // unavailable, and no substitute the customer has agreed to
}

export function getTotal(order) {
  return order.lines.reduce((sum, line) => sum + getLineTotal(line), 0);
}

// What the customer agreed to when they first placed the order.
export function getOriginalTotal(order) {
  return order.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

// ---------- Small helpers ----------

function fail(error) {
  return { ok: false, error };
}

// Returns a copy of the order in a new status, with the change written down.
function moveTo(order, status, by, at, note, changes = {}) {
  return {
    ok: true,
    order: {
      ...order,
      ...changes,
      status,
      history: [...order.history, { status, by, at, note }],
    },
  };
}

// ---------- Vendor answers a new order ----------

/**
 * @param {object} answers  Keyed by line id:
 *   { available: true } or { available: false, substitute: item | null }
 */
export function respondToOrder(order, answers, now) {
  if (order.status !== STATUS.PLACED) {
    return fail("This order has already been answered.");
  }

  const lines = order.lines.map((line) => {
    const answer = answers[line.id];
    if (!answer || answer.available) return line;
    const item = answer.substitute;
    return {
      ...line,
      available: false,
      // Copy the price now, so a later catalogue edit cannot change the offer.
      substitute: item
        ? {
            itemId: item.id,
            name: item.name,
            unit: item.unit,
            unitPrice: item.price,
            isCooked: Boolean(item.isCooked),
            decision: "pending",
          }
        : null,
    };
  });

  if (lines.every((line) => line.available)) {
    return moveTo(order, STATUS.CONFIRMED, "vendor", now, "All items available");
  }
  if (lines.every((line) => !line.available && !line.substitute)) {
    return fail("Nothing is left in this order. Reject it instead.");
  }
  return moveTo(
    order,
    STATUS.AWAITING_CUSTOMER,
    "vendor",
    now,
    "Some items are not available",
    { lines, customerReplyBy: now + CUSTOMER_REPLY_MINUTES * MINUTE }
  );
}

export function rejectOrder(order, reason, now) {
  if (order.status !== STATUS.PLACED) {
    return fail("This order has already been answered.");
  }
  if (reason.trim().length < 3) return fail("Give the customer a short reason.");
  return moveTo(order, STATUS.REJECTED, "vendor", now, reason.trim());
}

// ---------- Customer answers the changes ----------

/** @param {object} decisions  Keyed by line id: "accepted" or "declined" */
export function replyToChanges(order, decisions, now) {
  if (order.status !== STATUS.AWAITING_CUSTOMER) {
    return fail("This order is no longer waiting for your reply.");
  }

  const lines = order.lines.map((line) =>
    line.substitute
      ? { ...line, substitute: { ...line.substitute, decision: decisions[line.id] } }
      : line
  );

  const undecided = lines.some(
    (line) =>
      line.substitute && !["accepted", "declined"].includes(line.substitute.decision)
  );
  if (undecided) return fail("Accept or decline every substitute first.");
  if (getTotal({ lines }) === 0) {
    return fail("Nothing would be left in this order. Cancel it instead.");
  }
  return moveTo(order, STATUS.CONFIRMED, "customer", now, "Agreed to the changes", {
    lines,
  });
}

// ---------- Deadlines ----------

/**
 * Decides whether a part-filled order is still worth preparing when the
 * customer chose "keep what is available" and then did not reply.
 * One remaining item is enough (BR-09 and question Q5 in the SRS).
 *
 * @returns {boolean} true to continue with a smaller order, false to expire it
 */
export function isWorthKeeping(order) {
  return getTotal(order) > 0;
}

// The customer stayed silent, so follow the choice they made at checkout.
// Silence never means yes to a substitute.
function settleWithoutReply(order) {
  const lines = order.lines.map((line) =>
    line.substitute
      ? { ...line, substitute: { ...line.substitute, decision: "declined" } }
      : line
  );
  const smaller = { ...order, lines };
  const at = order.customerReplyBy;

  if (order.noReplyChoice === NO_REPLY.KEEP_AVAILABLE && isWorthKeeping(smaller)) {
    return moveTo(
      order,
      STATUS.CONFIRMED,
      "system",
      at,
      "No reply in time. Continuing with the available items, as chosen at checkout",
      { lines }
    );
  }
  return moveTo(
    order,
    STATUS.EXPIRED,
    "system",
    at,
    "The customer did not reply to the changes in time",
    { lines }
  );
}

// Returns the same order object if no deadline has passed.
export function applyDeadline(order, now) {
  if (order.status === STATUS.PLACED && now >= order.vendorReplyBy) {
    return moveTo(
      order,
      STATUS.EXPIRED,
      "system",
      order.vendorReplyBy,
      "The stall did not answer in time"
    ).order;
  }
  if (order.status === STATUS.AWAITING_CUSTOMER && now >= order.customerReplyBy) {
    return settleWithoutReply(order).order;
  }
  return order;
}

// ---------- Preparation and collection ----------

const NEXT_STEP = {
  [STATUS.CONFIRMED]: STATUS.PREPARING,
  [STATUS.PREPARING]: STATUS.READY,
  [STATUS.READY]: STATUS.COLLECTED,
};

export function getNextStep(order) {
  return NEXT_STEP[order.status] ?? null;
}

// One order is collected in one go, so any cooked food in it sets the shorter
// time. Items that are not being supplied do not count.
export function getHoldMinutes(order) {
  const hasCookedFood = order.lines.some((line) => {
    if (line.available) return line.isCooked;
    return line.substitute?.decision === "accepted" && line.substitute.isCooked;
  });
  return hasCookedFood ? COOKED_HOLD_MINUTES : READY_HOLD_MINUTES;
}

// The caller says which step it expects. If two taps arrive, the second one
// no longer matches and is refused instead of skipping a stage.
export function advanceOrder(order, expectedStep, now) {
  if (getNextStep(order) !== expectedStep) {
    return fail("This order has already moved on. Check its latest status.");
  }
  const changes =
    expectedStep === STATUS.READY
      ? {
          // Someone who asked to come at 5 pm is not late at 4 pm.
          holdUntil: Math.max(now, order.collectAt) + getHoldMinutes(order) * MINUTE,
        }
      : {};
  return moveTo(order, expectedStep, "vendor", now, "", changes);
}

export function markNotCollected(order, now) {
  if (order.status !== STATUS.READY) return fail("Only a ready order can be closed this way.");
  if (now < order.holdUntil) return fail("The collection time has not passed yet.");
  return moveTo(
    order,
    STATUS.NOT_COLLECTED,
    "vendor",
    now,
    "The customer did not come before the hold time ended"
  );
}

// ---------- Cancelling ----------

const CAN_CANCEL = {
  // Once food is being prepared the stall has spent money on it.
  customer: [STATUS.PLACED, STATUS.AWAITING_CUSTOMER, STATUS.CONFIRMED],
  vendor: [STATUS.AWAITING_CUSTOMER, STATUS.CONFIRMED, STATUS.PREPARING],
};

export function canCancel(order, role) {
  return CAN_CANCEL[role].includes(order.status);
}

export function cancelOrder(order, role, reason, now) {
  if (!canCancel(order, role)) {
    return fail("This order can no longer be cancelled in the app. Speak to the other party.");
  }
  if (role === "vendor" && reason.trim().length < 3) {
    return fail("Give the customer a short reason.");
  }
  return moveTo(order, STATUS.CANCELLED, role, now, reason.trim());
}

// ---------- Who may see an order ----------

// "customer", "vendor", or null when this person has nothing to do with it.
export function getRoleInOrder(user, order, stalls) {
  if (!user || !order) return null;
  if (user.role === "customer" && order.customerId === user.id) return "customer";
  const stall = stalls.find((item) => item.id === order.stallId);
  if (user.role === "vendor" && stall?.ownerId === user.id) return "vendor";
  return null;
}
