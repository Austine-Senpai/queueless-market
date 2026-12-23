// Money is always stored as a whole number of naira, never as a decimal,
// so totals can never pick up rounding errors.
export function formatNaira(amount) {
  const digits = Math.abs(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${amount < 0 ? "-" : ""}₦${digits}`;
}

// 14:05 -> "2:05 pm"
export function formatTime(timestamp) {
  const date = new Date(timestamp);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "am" : "pm"}`;
}

// Whole minutes until a deadline, rounded up. 0 means the time is up.
export function minutesLeft(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 60000));
}
