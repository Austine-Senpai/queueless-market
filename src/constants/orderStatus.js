import { colors } from "./styles";

// How each status is worded and coloured. The words always appear with the
// colour, so nobody has to tell colours apart to use the app.
export const STATUS_INFO = {
  PLACED: { label: "Waiting for stall", color: colors.info, background: colors.infoSoft },
  AWAITING_CUSTOMER: { label: "Waiting for customer", color: colors.attentionText, background: colors.attentionSoft },
  CONFIRMED: { label: "Confirmed", color: colors.primary, background: colors.primarySoft },
  PREPARING: { label: "Being prepared", color: colors.primary, background: colors.primarySoft },
  READY: { label: "Ready to collect", color: colors.onPrimary, background: colors.primary },
  COLLECTED: { label: "Collected", color: colors.muted, background: colors.background },
  REJECTED: { label: "Rejected by stall", color: colors.danger, background: colors.dangerSoft },
  CANCELLED: { label: "Cancelled", color: colors.danger, background: colors.dangerSoft },
  EXPIRED: { label: "Expired", color: colors.danger, background: colors.dangerSoft },
  NOT_COLLECTED: { label: "Not collected", color: colors.danger, background: colors.dangerSoft },
};
