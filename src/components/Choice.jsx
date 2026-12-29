import { Pressable, StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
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
              {inline ? (
                selected && <MaterialIcons name="check" size={18} color={colors.info} />
              ) : (
                <View style={[local.dot, selected && local.dotSelected]} />
              )}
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
  label: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 6 },
  stacked: { gap: 8 },
  inline: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.card,
  },
  optionInline: { flexGrow: 1, flexBasis: "45%", justifyContent: "center", gap: 6, borderRadius: 24 },
  selected: { borderColor: colors.info, backgroundColor: colors.infoSoft },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.muted },
  dotSelected: { borderColor: colors.info, borderWidth: 6 },
  optionText: { fontSize: 16, color: colors.text },
  detail: { fontSize: 14, lineHeight: 19, color: colors.muted, marginTop: 2 },
  error: { fontSize: 14, color: colors.danger, marginTop: 4 },
});
