import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/styles";
import { MAX_QUANTITY } from "../logic/validation";

export default function Stepper({ name, quantity, onChange }) {
  if (quantity === 0) {
    return (
      <Pressable
        onPress={() => onChange(1)}
        accessibilityRole="button"
        accessibilityLabel={`Add ${name}`}
        style={[local.button, { width: 72 }]}
      >
        <Text style={[local.sign, { fontSize: 16 }]}>Add</Text>
      </Pressable>
    );
  }
  const atMax = quantity >= MAX_QUANTITY;
  return (
    <View style={local.row}>
      <Pressable
        onPress={() => onChange(quantity - 1)}
        accessibilityRole="button"
        accessibilityLabel={`One less ${name}`}
        style={local.button}
      >
        <Text style={local.sign}>−</Text>
      </Pressable>
      <Text style={local.quantity} accessibilityLabel={`${quantity} ${name}`}>
        {quantity}
      </Text>
      <Pressable
        onPress={() => onChange(quantity + 1)}
        disabled={atMax}
        accessibilityRole="button"
        accessibilityLabel={`One more ${name}`}
        style={[local.button, atMax && { opacity: 0.4 }]}
      >
        <Text style={local.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const local = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  button: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sign: { fontSize: 22, fontWeight: "700", color: colors.primary },
  quantity: { minWidth: 36, textAlign: "center", fontSize: 17, fontWeight: "700", color: colors.text },
});
