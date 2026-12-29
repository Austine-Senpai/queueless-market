import { StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import Awning from "../../components/Awning";
import BasketBar from "../../components/BasketBar";
import EmptyState from "../../components/EmptyState";
import ItemPicture from "../../components/ItemPicture";
import Notice from "../../components/Notice";
import Screen from "../../components/Screen";
import { Fact } from "../../components/StallCard";
import Stepper from "../../components/Stepper";
import { colors, getStallColor, headingFont, styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { formatNaira } from "../../logic/format";

export default function Stall() {
  const { stallId } = useLocalSearchParams();
  const router = useRouter();
  const { stalls, items, baskets, setQuantity } = useMarket();

  const stall = stalls.find((item) => item.id === stallId);
  if (!stall) {
    return (
      <Screen>
        <EmptyState title="Stall not found" text="It may have left the market. Go back and choose another." />
      </Screen>
    );
  }

  const stallItems = items.filter((item) => item.stallId === stall.id);
  const lines = baskets[stall.id] ?? [];
  const total = lines.reduce((sum, line) => sum + line.priceSeen * line.quantity, 0);
  const color = getStallColor(stall.id);

  return (
    <Screen
      hero={
        <View>
          {/* The page takes the stall's own awning colour, header included. */}
          <Stack.Screen options={{ headerStyle: { backgroundColor: color } }} />
          <View style={{ backgroundColor: color }}>
            <View style={local.hero}>
              <Text style={local.name}>{stall.name}</Text>
              {stall.description ? <Text style={local.description}>{stall.description}</Text> : null}
              <View style={local.facts}>
                <Fact icon="place" text={stall.location} color={colors.onPrimary} />
                <Fact icon="schedule" text={stall.hours} color={colors.onPrimary} />
              </View>
            </View>
          </View>
          <Awning color={color} stripe={colors.soft} height={28} />
        </View>
      }
      footer={
        lines.length > 0 && (
          <BasketBar
            count={lines.length}
            total={total}
            onPress={() =>
              router.push({ pathname: "/checkout/[stallId]", params: { stallId: stall.id } })
            }
          />
        )
      }
    >
      {!stall.isOpen && (
        <Notice kind="attention" title="Closed right now" text="You can look around and fill a basket, but orders open when the stall does." />
      )}

      {stallItems.map((item) => {
        const quantity = lines.find((line) => line.itemId === item.id)?.quantity ?? 0;
        return (
          <View key={item.id} style={styles.itemRow}>
            <View style={!item.available && { opacity: 0.4 }}>
              <ItemPicture item={item} size={76} radius={18} />
            </View>
            <View style={styles.itemText}>
              <Text style={[styles.strong, { fontSize: 17 }]}>{item.name}</Text>
              <Text style={styles.money}>{formatNaira(item.price)}</Text>
              <Text style={styles.muted}>{item.unit}</Text>
              {item.available && item.runningLow && (
                <Text style={styles.warning}>Running low, may sell out</Text>
              )}
            </View>
            {item.available ? (
              <Stepper
                name={item.name}
                quantity={quantity}
                onChange={(next) => setQuantity(item, next)}
              />
            ) : (
              <Text style={styles.muted}>Not available</Text>
            )}
          </View>
        );
      })}
      {stallItems.length === 0 && (
        <EmptyState title="Nothing on sale yet" text="This stall has not added any items." />
      )}
    </Screen>
  );
}

const local = StyleSheet.create({
  hero: { width: "100%", maxWidth: 640, alignSelf: "center", paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16 },
  name: { ...headingFont, fontSize: 34, lineHeight: 40, color: colors.onPrimary },
  description: { fontSize: 16, lineHeight: 23, color: colors.onPrimary },
  facts: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 2, marginTop: 8 },
});
