import { StyleSheet } from "react-native";

// Light and high-contrast, because the app is used outdoors on older phones.
export const colors = {
  background: "#F1F5F2",
  card: "#FFFFFF",
  cardPressed: "#E4EDE7",
  border: "#CBD8D0",
  text: "#14231B",
  muted: "#52645A",
  primary: "#0B5D3B", // market green: main actions
  primarySoft: "#DDEDE4",
  onPrimary: "#FFFFFF",
  attention: "#F4B400", // yellow: someone is waiting for you
  attentionSoft: "#FFF3CF",
  attentionText: "#6B4E00",
  danger: "#A8261C",
  dangerSoft: "#FBE4E1",
  info: "#1F4E8C",
  infoSoft: "#E1EAF6",
};

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40, width: "100%", maxWidth: 640, alignSelf: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  heading: { fontSize: 24, fontWeight: "800", color: colors.text, marginBottom: 4 },
  subheading: { fontSize: 17, fontWeight: "700", color: colors.text, marginTop: 20, marginBottom: 8 },
  text: { fontSize: 16, lineHeight: 23, color: colors.text },
  strong: { fontSize: 16, fontWeight: "700", color: colors.text },
  muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
  warning: { fontSize: 14, lineHeight: 20, fontWeight: "600", color: colors.attentionText },
  money: { fontSize: 16, fontWeight: "700", color: colors.text, fontVariant: ["tabular-nums"] },
  struck: { textDecorationLine: "line-through", color: colors.muted, fontWeight: "400" },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  cardPressed: { backgroundColor: colors.cardPressed },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  fill: { flex: 1 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
});
