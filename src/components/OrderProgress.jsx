import { StyleSheet, Text, View } from "react-native";
import { PROGRESS_STEPS, STATUS_INFO } from "../constants/orderStatus";

// How far an order has got. Orders that were cancelled or expired show nothing.
export default function OrderProgress({ status }) {
  const { step, color } = STATUS_INFO[status];
  if (!step) return null;

  return (
    <View
      accessible
      accessibilityLabel={`Step ${step} of ${PROGRESS_STEPS.length}: ${PROGRESS_STEPS[step - 1]}`}
      style={local.row}
    >
      {PROGRESS_STEPS.map((label, index) => {
        const isDone = index < step;
        return (
          <View key={label} style={{ flex: 1 }}>
            <View style={[local.bar, { borderColor: color }, isDone && { backgroundColor: color }]} />
            <Text style={[local.label, { color }, isDone && { fontWeight: "700" }]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const local = StyleSheet.create({
  row: { flexDirection: "row", gap: 6, marginTop: 14 },
  bar: { height: 8, borderRadius: 4, borderWidth: 1.5 },
  label: { fontSize: 12, lineHeight: 16, marginTop: 5 },
});
