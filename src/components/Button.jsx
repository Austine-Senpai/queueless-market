import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../constants/styles";

/**
 * If onPress returns a promise, the button shows a spinner and ignores more
 * taps until it finishes, so impatient tapping cannot send something twice.
 *
 * @param {"primary"|"secondary"|"danger"} kind
 */
export default function Button({ title, onPress, kind = "primary", disabled = false }) {
  const [busy, setBusy] = useState(false);

  async function handlePress() {
    if (busy) return;
    setBusy(true);
    try {
      await onPress();
    } finally {
      setBusy(false);
    }
  }

  const color = kind === "primary" ? colors.onPrimary : kind === "danger" ? colors.danger : colors.primary;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || busy, busy }}
      style={({ pressed }) => [
        local.button,
        kind === "primary" ? local.primary : local.outline,
        kind === "danger" && { borderColor: colors.danger },
        (disabled || pressed) && { opacity: disabled ? 0.45 : 0.75 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={color} />
      ) : (
        <Text style={[local.text, { color }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const local = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.primary },
  outline: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.primary },
  text: { fontSize: 16, fontWeight: "700", textAlign: "center" },
});
