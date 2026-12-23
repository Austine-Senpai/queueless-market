// Each validate function returns an object of error messages, one per field.
// An empty object means the form is valid.

export const MAX_QUANTITY = 50;
export const MAX_PRICE = 1000000;

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

// "1,500" -> 1500. Anything that is not a whole number becomes NaN.
export function parsePrice(text) {
  const cleaned = String(text).replace(/[,\s₦]/g, "");
  return /^\d+$/.test(cleaned) ? Number(cleaned) : NaN;
}

export function validateSignUp({ name, phone, pin, role }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Enter your name (at least 2 letters).";
  if (!/^0[789][01]\d{8}$/.test(phone.trim())) {
    errors.phone = "Enter an 11-digit Nigerian mobile number, e.g. 08012345678.";
  }
  if (!/^\d{4}$/.test(pin)) errors.pin = "Your PIN must be exactly 4 digits.";
  if (role !== "customer" && role !== "vendor") {
    errors.role = "Choose whether you are buying or selling.";
  }
  return errors;
}

export function validateStall({ name, location, hours }) {
  const errors = {};
  if (name.trim().length < 3) errors.name = "Enter a stall name (at least 3 letters).";
  if (location.trim().length < 3) {
    errors.location = "Say where customers will find you, e.g. Line B, Stall 14.";
  }
  if (!hours.trim()) errors.hours = "Enter your usual hours, e.g. 8 am to 6 pm.";
  return errors;
}

export function validateItem({ name, unit, price }, otherItems) {
  const errors = {};
  const cleanName = name.trim().toLowerCase();
  if (cleanName.length < 2) {
    errors.name = "Enter the item name.";
  } else if (otherItems.some((item) => item.name.toLowerCase() === cleanName)) {
    errors.name = "You already have an item with this name.";
  }
  if (!unit.trim()) errors.unit = "Say how it is sold, e.g. per kg or per plate.";

  const amount = parsePrice(price);
  if (Number.isNaN(amount) || amount < 1 || amount > MAX_PRICE) {
    errors.price = "Enter a whole naira price from 1 to 1,000,000.";
  }
  return errors;
}
