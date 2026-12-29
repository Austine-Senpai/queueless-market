import { colors } from "./styles";

// The four steps drawn on an order's progress bar.
export const PROGRESS_STEPS = ["Sent", "Accepted", "Preparing", "Ready"];

// How each status is worded and coloured. The words always appear with the
// colour, so nobody has to tell colours apart to use the app.
// `step` is how many progress steps are done. Orders that ended early have none.
export const STATUS_INFO = {
  PLACED: { label: "Waiting for stall", color: colors.text, background: colors.border, step: 1 },
  AWAITING_CUSTOMER: { label: "Waiting for customer", color: colors.attentionText, background: colors.attentionSoft, step: 1 },
  CONFIRMED: { label: "Confirmed", color: colors.info, background: colors.infoSoft, step: 2 },
  PREPARING: { label: "Being prepared", color: colors.info, background: colors.infoSoft, step: 3 },
  READY: { label: "Ready to collect", color: colors.onPrimary, background: colors.info, step: 4 },
  COLLECTED: { label: "Collected", color: colors.muted, background: colors.soft, step: 4 },
  REJECTED: { label: "Rejected by stall", color: colors.danger, background: colors.dangerSoft },
  CANCELLED: { label: "Cancelled", color: colors.danger, background: colors.dangerSoft },
  EXPIRED: { label: "Expired", color: colors.danger, background: colors.dangerSoft },
  NOT_COLLECTED: { label: "Not collected", color: colors.danger, background: colors.dangerSoft },
};
