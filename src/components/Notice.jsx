import { StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/styles";

const LOOKS = {
  error: { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
  attention: { backgroundColor: colors.attentionSoft, borderColor: colors.attention },
  info: { backgroundColor: colors.infoSoft, borderColor: colors.info },
  success: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
};

// A message box. Shows nothing when there is no message, so screens can write
// <Notice kind="error" text={error} /> without checking first.
export default function Notice({ kind = "info", title, text }) {
  if (!title && !text) return null;
  return (
    <View
      style={[local.box, LOOKS[kind]]}
      accessibilityRole={kind === "error" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
    >
      {title ? <Text style={local.title}>{title}</Text> : null}
      {text ? <Text style={local.text}>{text}</Text> : null}
    </View>
  );
}

const local = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 10, padding: 12, marginVertical: 8 },
  title: { fontSize: 16, fontWeight: "700", color: colors.text },
  text: { fontSize: 15, lineHeight: 21, color: colors.text },
});
