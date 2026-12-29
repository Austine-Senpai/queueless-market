import { StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { colors } from "../constants/styles";

const LOOKS = {
  error: { background: colors.dangerSoft, color: colors.danger, icon: "error" },
  attention: { background: colors.attentionSoft, color: colors.attentionText, icon: "timer" },
  info: { background: colors.infoSoft, color: colors.info, icon: "info" },
  success: { background: colors.infoSoft, color: colors.info, icon: "check-circle" },
};

// A message box. Shows nothing when there is no message, so screens can write
// <Notice kind="error" text={error} /> without checking first.
export default function Notice({ kind = "info", title, text }) {
  if (!title && !text) return null;
  const { background, color, icon } = LOOKS[kind];
  return (
    <View
      style={[local.box, { backgroundColor: background }]}
      accessibilityRole={kind === "error" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
    >
      <MaterialIcons name={icon} size={22} color={color} />
      <View style={{ flex: 1 }}>
        {title ? <Text style={local.title}>{title}</Text> : null}
        {text ? <Text style={local.text}>{text}</Text> : null}
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  box: { flexDirection: "row", gap: 10, borderRadius: 14, padding: 14, marginVertical: 8 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: "700", color: colors.text },
  text: { fontSize: 15, lineHeight: 21, color: colors.text },
});
