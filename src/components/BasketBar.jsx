import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/styles";
import { formatNaira } from "../logic/format";

// Stays at the bottom of a stall's page, so the basket is always one tap away.
export default function BasketBar({ count, total, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Review basket, ${count} ${count === 1 ? "item" : "items"}, ${formatNaira(total)}`}
      style={({ pressed }) => [local.bar, pressed && { opacity: 0.8 }]}
    >
      <View style={local.count}>
        <Text style={local.countText}>{count}</Text>
      </View>
      <Text style={[local.text, { flex: 1 }]}>Review basket</Text>
      <Text style={local.text}>{formatNaira(total)}</Text>
    </Pressable>
  );
}

const local = StyleSheet.create({
  bar: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 28,
    backgroundColor: colors.primary,
  },
  count: { minWidth: 30, height: 30, borderRadius: 15, paddingHorizontal: 6, alignItems: "center", justifyContent: "center", backgroundColor: colors.accent },
  countText: { fontSize: 15, fontWeight: "800", color: colors.text },
  text: { fontSize: 17, fontWeight: "700", color: colors.onPrimary },
});
