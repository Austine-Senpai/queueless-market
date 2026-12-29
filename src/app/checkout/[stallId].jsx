import { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Button from "../../components/Button";
import Choice from "../../components/Choice";
import EmptyState from "../../components/EmptyState";
import ItemPicture from "../../components/ItemPicture";
import Notice from "../../components/Notice";
import Screen from "../../components/Screen";
import Stepper from "../../components/Stepper";
import { styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { formatNaira } from "../../logic/format";
import { findBasketProblems } from "../../logic/marketRules";
import { COOKED_HOLD_MINUTES, NO_REPLY } from "../../logic/orderRules";

const COLLECT_OPTIONS = [
  { value: 30, label: "30 min" },
  { value: 60, label: "1 hour" },
  { value: 120, label: "2 hours" },
  { value: 180, label: "3 hours" },
];

const NO_REPLY_OPTIONS = [
  {
    value: NO_REPLY.KEEP_AVAILABLE,
    label: "Continue with what is available",
    detail: "You pay only for those items. No substitute is added without your yes.",
  },
  {
    value: NO_REPLY.CANCEL_ALL,
    label: "Cancel the whole order",
    detail: "Best if you need everything together.",
  },
];

export default function Checkout() {
  const { stallId } = useLocalSearchParams();
  const router = useRouter();
  const { stalls, items, baskets, isOnline, setQuantity, acceptBasketChanges, placeOrder } =
    useMarket();

  // Made once per visit to this page. Pressing the button again sends the
  // same id, which the market recognises as the same order.
  const [requestId] = useState(() => `request-${Date.now()}-${Math.random()}`);
  const [collectInMinutes, setCollectInMinutes] = useState(60);
  const [noReplyChoice, setNoReplyChoice] = useState(null);
  const [error, setError] = useState("");

  const stall = stalls.find((item) => item.id === stallId);
  const lines = baskets[stallId] ?? [];

  if (!stall || lines.length === 0) {
    return (
      <Screen>
        <EmptyState title="Your basket is empty" text="Add something from a stall first.">
          <Button title="See stalls" onPress={() => router.replace("/customer")} />
        </EmptyState>
      </Screen>
    );
  }

  const problems = findBasketProblems(lines, items);
  const total = lines.reduce((sum, line) => sum + line.priceSeen * line.quantity, 0);

  const hasCookedFood = lines.some(
    (line) => items.find((item) => item.id === line.itemId)?.isCooked
  );

  async function submit() {
    if (!noReplyChoice) {
      setError("Choose what should happen if something runs out and you do not reply.");
      return;
    }
    const result = await placeOrder({ requestId, stallId, collectInMinutes, noReplyChoice });
    if (!result.ok) {
      setError(result.error);
    } else if (result.savedOffline) {
      router.replace("/customer/orders");
    } else {
      router.replace({ pathname: "/order/[orderId]", params: { orderId: result.order.id } });
    }
  }

  return (
    <Screen
      footer={
        <>
          <Notice kind="error" text={error} />
          <Button
            title={isOnline ? `Place order · ${formatNaira(total)}` : "Save order to send later"}
            disabled={problems.length > 0 || !stall.isOpen}
            onPress={submit}
          />
        </>
      }
    >
      <Text style={styles.heading}>{stall.name}</Text>
      <Text style={[styles.muted, { marginBottom: 12 }]}>{stall.location}</Text>

      {problems.length > 0 && (
        <View style={styles.card}>
          <Notice kind="attention" title="Something changed since you filled your basket" />
          {problems.map(({ itemId, type, item }) => {
            const line = lines.find((entry) => entry.itemId === itemId);
            return (
              <Text key={itemId} style={styles.text}>
                {type === "price"
                  ? `${item.name}: was ${formatNaira(line.priceSeen)}, now ${formatNaira(item.price)}`
                  : `${item?.name ?? "An item"} is no longer available`}
              </Text>
            );
          })}
          <Button title="Update my basket" onPress={() => acceptBasketChanges(stallId)} />
        </View>
      )}

      {lines.map((line) => {
        const item = items.find((entry) => entry.id === line.itemId);
        if (!item) return null; // deleted by the stall, and explained in the box above
        return (
          <View key={line.itemId} style={styles.itemRow}>
            <ItemPicture item={item} size={60} />
            <View style={styles.itemText}>
              <Text style={styles.strong}>{item.name}</Text>
              <Text style={styles.muted}>
                {formatNaira(line.priceSeen)} {item.unit}
              </Text>
              {item.available && item.runningLow && (
                <Text style={styles.warning}>Running low, may sell out</Text>
              )}
              <Text style={styles.money}>{formatNaira(line.priceSeen * line.quantity)}</Text>
            </View>
            <Stepper
              name={item.name}
              quantity={line.quantity}
              onChange={(next) => setQuantity(item, next)}
            />
          </View>
        );
      })}

      <View style={[styles.row, { marginTop: 14 }]}>
        <Text style={[styles.strong, { fontSize: 18 }]}>Total</Text>
        <Text style={[styles.money, { fontSize: 22 }]}>{formatNaira(total)}</Text>
      </View>
      <Text style={styles.muted}>You pay the stall directly. This app does not take payments.</Text>

      <Choice
        inline
        label="When will you collect it?"
        options={COLLECT_OPTIONS}
        value={collectInMinutes}
        onChange={setCollectInMinutes}
      />
      {hasCookedFood && (
        <Text style={[styles.muted, { marginTop: 6 }]}>
          Your basket has cooked food, so the stall holds the order for only {COOKED_HOLD_MINUTES}{" "}
          minutes after this time.
        </Text>
      )}
      <Choice
        label="If something runs out and you do not reply within 10 minutes"
        options={NO_REPLY_OPTIONS}
        value={noReplyChoice}
        onChange={(value) => {
          setNoReplyChoice(value);
          setError("");
        }}
      />

      {!stall.isOpen && (
        <Notice kind="attention" title="Closed right now" text="Your basket is kept. Order when the stall opens." />
      )}
    </Screen>
  );
}
