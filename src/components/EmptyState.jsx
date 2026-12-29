import { Text, View } from "react-native";
import { styles } from "../constants/styles";
import ItemPicture from "./ItemPicture";

const BASKET = { name: "" }; // no name matches, so this is the general picture

export default function EmptyState({ title, text, children }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 16 }}>
      <ItemPicture item={BASKET} size={132} radius={66} />
      <Text style={[styles.heading, { fontSize: 22, textAlign: "center", marginTop: 18 }]}>{title}</Text>
      <Text style={[styles.muted, { fontSize: 15, textAlign: "center" }]}>{text}</Text>
      {children}
    </View>
  );
}
