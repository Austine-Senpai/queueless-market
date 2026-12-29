import { StyleSheet, Text } from "react-native";
import { STATUS_INFO } from "../constants/orderStatus";

export default function StatusBadge({ status }) {
  const { label, color, background } = STATUS_INFO[status];
  return <Text style={[local.badge, { color, backgroundColor: background }]}>{label}</Text>;
}

const local = StyleSheet.create({
  badge: {
    fontSize: 13,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 13,
    overflow: "hidden",
  },
});
