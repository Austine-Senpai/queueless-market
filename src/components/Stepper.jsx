import { Pressable, StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { colors } from "../constants/styles";
import { MAX_QUANTITY } from "../logic/validation";

export default function Stepper({ name, quantity, onChange }) {
  if (quantity === 0) {
    return (
      <Pressable
        onPress={() => onChange(1)}
        accessibilityRole="button"
        accessibilityLabel={`Add ${name}`}
        style={[local.button, local.add]}
      >
        <Text style={local.addText}>Add</Text>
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
        <MaterialIcons name="remove" size={24} color={colors.text} />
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
        <MaterialIcons name="add" size={24} color={colors.text} />
      </Pressable>
    </View>
  );
}

const local = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", borderRadius: 24, backgroundColor: colors.accent },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  add: { width: 76, backgroundColor: colors.accent },
  addText: { fontSize: 16, fontWeight: "700", color: colors.text },
  quantity: { minWidth: 32, textAlign: "center", fontSize: 17, fontWeight: "700", color: colors.text },
});
