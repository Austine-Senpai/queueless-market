import { Image, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/styles";
import { getPictureName } from "../logic/pictures";

const SUN = "#FFEDB8";
const SKY = "#DFEAF9";
const BLUSH = "#FFE2DC";

// Stored inside the app, so looking around the market downloads no pictures.
const PICTURES = {
  tomato: { source: require("../../assets/food/tomato.png"), tile: SUN },
  pepper: { source: require("../../assets/food/pepper.png"), tile: SKY },
  onion: { source: require("../../assets/food/onion.png"), tile: SUN },
  yam: { source: require("../../assets/food/yam.png"), tile: BLUSH },
  ugu: { source: require("../../assets/food/ugu.png"), tile: SUN },
  spinach: { source: require("../../assets/food/spinach.png"), tile: BLUSH },
  "sweet-potato": { source: require("../../assets/food/sweet-potato.png"), tile: SKY },
  plantain: { source: require("../../assets/food/plantain.png"), tile: SKY },
  "garden-egg": { source: require("../../assets/food/garden-egg.png"), tile: BLUSH },
  jollof: { source: require("../../assets/food/jollof.png"), tile: SKY },
  "fried-rice": { source: require("../../assets/food/fried-rice.png"), tile: BLUSH },
  egusi: { source: require("../../assets/food/egusi.png"), tile: SUN },
  "pounded-yam": { source: require("../../assets/food/pounded-yam.png"), tile: SKY },
  "moi-moi": { source: require("../../assets/food/moi-moi.png"), tile: SUN },
  rice: { source: require("../../assets/food/rice.png"), tile: SKY },
  beans: { source: require("../../assets/food/beans.png"), tile: SUN },
  garri: { source: require("../../assets/food/garri.png"), tile: BLUSH },
  "any-cooked": { source: require("../../assets/food/any-cooked.png"), tile: SUN },
  "any-fresh": { source: require("../../assets/food/any-fresh.png"), tile: BLUSH },
};

/**
 * A drawing of the kind of food, not a photo of the exact item. The name is
 * always written beside it, so screen readers skip the picture.
 *
 * @param {boolean} tile   false leaves out the coloured square behind it
 * @param {number}  radius corner size; half of `size` makes a circle
 */
export default function ItemPicture({ item, size = 64, tile = true, radius = 14 }) {
  const picture = PICTURES[getPictureName(item)];
  const inner = tile ? size * 0.8 : size;
  return (
    <View
      aria-hidden
      style={[
        local.box,
        { width: size, height: size, borderRadius: radius },
        tile && { backgroundColor: picture.tile },
      ]}
    >
      <Image source={picture.source} style={{ width: inner, height: inner }} resizeMode="contain" />
    </View>
  );
}

// The first few items of an order or basket, overlapping, with "+2" for the rest.
export function PictureRow({ items, max = 4 }) {
  const extra = items.length - max;
  return (
    <View aria-hidden style={{ flexDirection: "row", paddingLeft: 8 }}>
      {items.slice(0, max).map((item, index) => (
        <View key={index} style={local.overlap}>
          <ItemPicture item={item} size={38} radius={19} />
        </View>
      ))}
      {extra > 0 && (
        <View style={[local.overlap, local.more]}>
          <Text style={local.moreText}>+{extra}</Text>
        </View>
      )}
    </View>
  );
}

const local = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  overlap: { marginLeft: -8, borderWidth: 2, borderColor: colors.card, borderRadius: 21 },
  more: { width: 42, height: 42, alignItems: "center", justifyContent: "center", backgroundColor: colors.soft },
  moreText: { fontSize: 14, fontWeight: "700", color: colors.text },
});
