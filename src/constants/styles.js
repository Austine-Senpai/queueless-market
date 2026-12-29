import { StyleSheet } from "react-native";

// Light and high-contrast, because the app is used outdoors on older phones.
// Red and yellow lead. Blue is kept for "chosen" and "going well", because red
// already means the brand and could be read as a problem.
export const colors = {
  background: "#FFFFFF",
  soft: "#FFF6E0", // quiet fill behind pictures and inside boxes
  card: "#FFFFFF",
  cardPressed: "#FFEFC8",
  border: "#EDE2D6",
  text: "#2B1512",
  muted: "#6B5551",
  primary: "#C8102E", // red: page tops and main actions
  onPrimary: "#FFFFFF",
  accent: "#FFC425", // yellow: Add buttons, counts, and "someone is waiting for you"
  attentionSoft: "#FFF0C2",
  attentionText: "#6B4700",
  danger: "#8E1230", // darker than the brand red, and always with words or an icon
  dangerSoft: "#FBE4E6",
  info: "#1B4B91", // blue: chosen, open, going well
  infoSoft: "#E2ECFA",
};

// One bundled font, used only for names and headings. Everything else uses the
// phone's own font, which is quick to draw and includes the naira sign.
export const headingFont = { fontFamily: "Gabarito", fontWeight: "normal" };

// Every stall gets its own awning colour, worked out from its id so that it
// never changes and nothing extra has to be saved.
const AWNING_COLORS = ["#7A4310", "#8A2A5B", "#C8102E", "#B4460B"]; // pepper seed, onion, tomato, palm oil

export function getStallColor(stallId) {
  const sum = [...stallId].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return AWNING_COLORS[sum % AWNING_COLORS.length];
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40, width: "100%", maxWidth: 640, alignSelf: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  heading: { ...headingFont, fontSize: 26, lineHeight: 32, color: colors.text, marginBottom: 4 },
  subheading: { ...headingFont, fontSize: 20, lineHeight: 26, color: colors.text, marginTop: 24, marginBottom: 10 },
  text: { fontSize: 16, lineHeight: 23, color: colors.text },
  strong: { fontSize: 16, lineHeight: 22, fontWeight: "700", color: colors.text },
  muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
  warning: { fontSize: 14, lineHeight: 20, fontWeight: "600", color: colors.attentionText },
  money: { fontSize: 16, fontWeight: "700", color: colors.text, fontVariant: ["tabular-nums"] },
  struck: { textDecorationLine: "line-through", color: colors.muted, fontWeight: "400" },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  cardPressed: { backgroundColor: colors.cardPressed },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  fill: { flex: 1 },
  // One item with a picture. On a narrow phone the buttons drop to a second
  // line, so the name always keeps room to be read.
  itemRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemText: { flex: 1, minWidth: 100 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
});
