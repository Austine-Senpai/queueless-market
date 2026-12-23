import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import Screen from "../../components/Screen";
import { styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { formatNaira } from "../../logic/format";

// One basket per stall, because each stall accepts and prepares its own order.
export default function Basket() {
  const { baskets, stalls } = useMarket();
  const router = useRouter();
  const entries = Object.entries(baskets);

  return (
    <Screen>
      {entries.length > 1 && (
        <Text style={[styles.muted, { marginBottom: 12 }]}>
          Each stall is a separate order, with its own collection time.
        </Text>
      )}
      {entries.map(([stallId, lines]) => {
        const total = lines.reduce((sum, line) => sum + line.priceSeen * line.quantity, 0);
        return (
          <View key={stallId} style={styles.card}>
            <View style={styles.row}>
              <Text style={[styles.strong, styles.fill]}>
                {stalls.find((stall) => stall.id === stallId)?.name}
              </Text>
              <Text style={styles.money}>{formatNaira(total)}</Text>
            </View>
            <Text style={styles.muted}>
              {lines.length} {lines.length === 1 ? "item" : "items"}
            </Text>
            <Button
              title="Review and order"
              onPress={() => router.push({ pathname: "/checkout/[stallId]", params: { stallId } })}
            />
          </View>
        );
      })}
      {entries.length === 0 && (
        <EmptyState title="Your basket is empty" text="Items you add from a stall appear here.">
          <Button title="See stalls" onPress={() => router.navigate("/customer")} />
        </EmptyState>
      )}
    </Screen>
  );
}
