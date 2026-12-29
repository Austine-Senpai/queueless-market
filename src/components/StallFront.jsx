import { StyleSheet, View } from "react-native";
import { colors } from "../constants/styles";
import Awning from "./Awning";
import ItemPicture from "./ItemPicture";

// A stall seen from the front: an awning, with its goods on the counter below.
export default function StallFront({ color, items, size = 66, stripe, awningHeight }) {
  return (
    <View style={{ backgroundColor: colors.soft }}>
      <Awning color={color} stripe={stripe} height={awningHeight} />
      <View style={local.goods}>
        {items.map((item) => (
          <ItemPicture key={item.name} item={item} size={size} tile={false} />
        ))}
      </View>
      <View style={{ height: 6, backgroundColor: color }} />
    </View>
  );
}

const local = StyleSheet.create({
  goods: { flexDirection: "row", justifyContent: "space-evenly", paddingTop: 8 },
});
