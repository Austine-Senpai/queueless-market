import { test } from "node:test";
import assert from "node:assert/strict";
import { formatNaira, minutesLeft } from "../src/logic/format.js";
import { parsePrice, validateItem, validateSignUp, validateStall } from "../src/logic/validation.js";

const person = { name: "Ada", phone: "08000000009", pin: "1234", role: "customer" };
const rice = { name: "Rice", unit: "per kg", price: "1,500" };

test("a complete sign-up form has no errors", () => {
  assert.deepEqual(validateSignUp(person), {});
});

test("bad phone, PIN, name and role are each reported", () => {
  const errors = validateSignUp({ name: " ", phone: "12345", pin: "12", role: "" });
  assert.deepEqual(Object.keys(errors).sort(), ["name", "phone", "pin", "role"]);
});

test("a stall needs a name, location and hours", () => {
  assert.equal(Object.keys(validateStall({ name: "", location: "", hours: "" })).length, 3);
});

test("price boundaries: 1 and 1,000,000 pass; 0, 1,000,001, decimals and words fail", () => {
  const isValid = (price) => !validateItem({ ...rice, price }, []).price;
  assert.deepEqual(
    ["1", "1000000", "0", "1000001", "99.50", "-5", "free", ""].map(isValid),
    [true, true, false, false, false, false, false, false]
  );
});

test("an item name can be used once per stall, ignoring capitals", () => {
  assert.ok(validateItem({ ...rice, name: "RICE" }, [{ name: "Rice" }]).name);
});

test("money and time helpers", () => {
  assert.equal(formatNaira(1234567), "₦1,234,567");
  assert.equal(formatNaira(-4500), "-₦4,500");
  assert.equal(parsePrice("₦1,500"), 1500);
  assert.equal(minutesLeft(61000, 0), 2);
  assert.equal(minutesLeft(0, 5000), 0);
});
