import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../constants/styles";

// A labelled text box that shows its own error. Other props go to TextInput.
export default function Field({ label, error, ...inputProps }) {
  return (
    <View style={local.wrapper}>
      <Text style={local.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[local.input, error && { borderColor: colors.danger }]}
        {...inputProps}
      />
      {error ? <Text style={local.error}>{error}</Text> : null}
    </View>
  );
}

const local = StyleSheet.create({
  wrapper: { marginTop: 14 },
  label: { fontSize: 15, fontWeight: "600", color: colors.text, marginBottom: 6 },
  input: {
    minHeight: 50,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.card,
  },
  error: { fontSize: 14, color: colors.danger, marginTop: 4 },
});
