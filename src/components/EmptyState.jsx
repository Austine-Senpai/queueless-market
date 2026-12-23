import { Text, View } from "react-native";
import { styles } from "../constants/styles";

export default function EmptyState({ title, text, children }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: 48, paddingHorizontal: 16 }}>
      <Text style={[styles.strong, { fontSize: 18, textAlign: "center" }]}>{title}</Text>
      <Text style={[styles.muted, { textAlign: "center", marginTop: 6 }]}>{text}</Text>
      {children}
    </View>
  );
}
