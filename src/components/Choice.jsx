import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/styles";

/**
 * Pick one of a few options.
 * @param {Array} options  [{ value, label, detail? }]
 * @param {boolean} inline  true puts short options side by side
 */
export default function Choice({ label, options, value, onChange, error, inline = false }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ marginTop: 14 }}>
      {label ? <Text style={local.label}>{label}</Text> : null}
      <View style={inline ? local.inline : local.stacked}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              style={[local.option, inline && local.optionInline, selected && local.selected]}
            >
              <View style={[local.dot, selected && local.dotSelected]} />
              <View style={{ flexShrink: 1 }}>
                <Text style={[local.optionText, selected && { fontWeight: "700" }]}>
                  {option.label}
                </Text>
                {option.detail ? <Text style={local.detail}>{option.detail}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={local.error}>{error}</Text> : null}
    </View>
  );
}

const local = StyleSheet.create({
  label: { fontSize: 15, fontWeight: "600", color: colors.text, marginBottom: 6 },
  stacked: { gap: 8 },
  inline: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.card,
  },
  optionInline: { flexGrow: 1, flexBasis: "45%" },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.muted },
  dotSelected: { borderColor: colors.primary, borderWidth: 6 },
  optionText: { fontSize: 16, color: colors.text },
  detail: { fontSize: 14, lineHeight: 19, color: colors.muted, marginTop: 2 },
  error: { fontSize: 14, color: colors.danger, marginTop: 4 },
});
