import { Pressable, StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { colors, getStallColor, headingFont, styles } from "../constants/styles";
import { formatNaira } from "../logic/format";
import ItemPicture from "./ItemPicture";
import StallFront from "./StallFront";

/**
 * One stall in the list. The vendor sees the same card as a preview.
 * @param {Array} available items the stall can sell now
 * @param {Array} matches   items that fit the search, listed with their prices
 */
export default function StallCard({ stall, available, matches = [], onPress }) {
  const onCounter = (matches.length > 0 ? matches : available).slice(0, 4);

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={onPress ? `Open ${stall.name}` : undefined}
      style={({ pressed }) => [styles.card, local.card, pressed && styles.cardPressed]}
    >
      <View style={!stall.isOpen && { opacity: 0.55 }}>
        <StallFront color={stall.isOpen ? getStallColor(stall.id) : colors.muted} items={onCounter} />
      </View>

      <View style={local.body}>
        <View style={styles.row}>
          <Text style={[local.name, styles.fill]}>{stall.name}</Text>
          <Text style={[local.status, stall.isOpen ? local.open : local.closed]}>
            {stall.isOpen ? "Open" : "Closed"}
          </Text>
        </View>
        {stall.description ? <Text style={styles.text}>{stall.description}</Text> : null}
        <View style={local.facts}>
          <Fact icon="place" text={stall.location} />
          <Fact icon="schedule" text={stall.hours} />
        </View>

        {matches.map((item) => (
          <View key={item.id} style={local.match}>
            <ItemPicture item={item} size={44} radius={10} />
            <View style={styles.fill}>
              <Text style={styles.text}>{item.name}</Text>
              {item.runningLow && <Text style={styles.warning}>Running low</Text>}
            </View>
            <Text style={styles.money}>
              {formatNaira(item.price)} {item.unit}
            </Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

export function Fact({ icon, text, color = colors.muted }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <MaterialIcons name={icon} size={17} color={color} />
      <Text style={[styles.muted, { color }]}>{text}</Text>
    </View>
  );
}

const local = StyleSheet.create({
  card: { padding: 0, overflow: "hidden" },
  body: { padding: 14 },
  name: { ...headingFont, fontSize: 22, lineHeight: 28, color: colors.text },
  status: { fontSize: 13, fontWeight: "700", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, overflow: "hidden" },
  open: { color: colors.info, backgroundColor: colors.infoSoft },
  closed: { color: colors.text, backgroundColor: colors.border },
  facts: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 2, marginTop: 6 },
  match: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 12 },
});
