import { Text } from "react-native";
import { STATUS_INFO } from "../constants/orderStatus";

export default function StatusBadge({ status }) {
  const { label, color, background } = STATUS_INFO[status];
  return (
    <Text
      style={{
        color,
        backgroundColor: background,
        fontSize: 13,
        fontWeight: "700",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        overflow: "hidden",
      }}
    >
      {label}
    </Text>
  );
}
