import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, styles } from "../constants/styles";

// One yes/no option. `name` is what a screen reader says, when the visible
// label alone would not be clear.
export default function CheckBox({ label, name = label, detail, checked, onChange }) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityLabel={name}
      accessibilityState={{ checked }}
      aria-checked={checked}
      style={local.row}
    >
      <View style={[local.box, checked && local.boxChecked]}>
        {checked ? <Text style={local.tick}>✓</Text> : null}
      </View>
      <View style={styles.fill}>
        <Text style={styles.text}>{label}</Text>
        {detail ? <Text style={styles.muted}>{detail}</Text> : null}
      </View>
    </Pressable>
  );
}

const local = StyleSheet.create({
  row: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: colors.onPrimary, fontSize: 15, lineHeight: 18, fontWeight: "800" },
});
