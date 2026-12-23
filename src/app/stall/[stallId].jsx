import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import Notice from "../../components/Notice";
import Screen from "../../components/Screen";
import Stepper from "../../components/Stepper";
import { colors, styles } from "../../constants/styles";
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

  return (
    <Screen
      footer={
        lines.length > 0 && (
          <View style={{ backgroundColor: colors.card, padding: 16, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.border }}>
            <Button
              title={`Review basket · ${formatNaira(total)}`}
              onPress={() =>
                router.push({ pathname: "/checkout/[stallId]", params: { stallId: stall.id } })
              }
            />
          </View>
        )
      }
    >
      <Text style={styles.heading}>{stall.name}</Text>
      {stall.description ? <Text style={styles.text}>{stall.description}</Text> : null}
      <Text style={[styles.muted, { marginBottom: 12 }]}>
        {stall.location} · {stall.hours}
      </Text>
      {!stall.isOpen && (
        <Notice kind="attention" title="Closed right now" text="You can look around and fill a basket, but orders open when the stall does." />
      )}

      {stallItems.map((item) => {
        const quantity = lines.find((line) => line.itemId === item.id)?.quantity ?? 0;
        return (
          <View key={item.id} style={[styles.card, styles.row, !item.available && { opacity: 0.6 }]}>
            <View style={styles.fill}>
              <Text style={styles.strong}>{item.name}</Text>
              <Text style={styles.muted}>
                {formatNaira(item.price)} {item.unit}
              </Text>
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
