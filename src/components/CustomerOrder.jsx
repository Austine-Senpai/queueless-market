import { useState } from "react";
import { Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { colors, styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import { formatNaira, formatTime, minutesLeft } from "../logic/format";
import {
  NO_REPLY, STATUS, canCancel, cancelOrder, getOriginalTotal, getTotal, replyToChanges,
} from "../logic/orderRules";
import Button from "./Button";
import Choice from "./Choice";
import ConfirmButton from "./ConfirmButton";
import ItemPicture from "./ItemPicture";
import Notice from "./Notice";
import OrderLines from "./OrderLines";

const REFUND_NOTE =
  "This app does not take payments. If you already paid the stall, show them this order number and ask for your money back.";

function getMessage(order, stall, now) {
  switch (order.status) {
    case STATUS.PLACED:
      return {
        kind: "info",
        title: `The stall has ${minutesLeft(order.vendorReplyBy, now)} min to answer`,
        text: "If they do not answer in time, this order closes by itself.",
      };
    case STATUS.CONFIRMED:
      // Confirmed by the clock, not by the customer: say so plainly.
      if (order.history.at(-1).by === "system") {
        return {
          kind: "attention",
          title: "Confirmed without the missing items",
          text: "You did not reply in time, so the stall continues with what it has, as you chose at checkout. No substitute was added. You can still cancel until the stall starts preparing it.",
        };
      }
      return { kind: "success", title: "Your order is confirmed", text: "You can still cancel until the stall starts preparing it." };
    case STATUS.PREPARING:
      return { kind: "success", title: "The stall is preparing your order", text: "To change anything now, speak to the stall." };
    case STATUS.READY:
      return {
        kind: "success",
        title: `Collect from ${stall?.location ?? "the stall"}`,
        text: `Show order number ${order.number}. The stall will hold it until ${formatTime(order.holdUntil)}.`,
      };
    case STATUS.REJECTED:
    case STATUS.CANCELLED:
    case STATUS.EXPIRED:
      return { kind: "error", title: order.history.at(-1).note || "This order was cancelled", text: REFUND_NOTE };
    case STATUS.NOT_COLLECTED:
      return { kind: "error", title: "This order was not collected", text: "Speak to the stall if you still want it." };
    default:
      return null;
  }
}

export default function CustomerOrder({ order }) {
  const { now, stalls, changeOrder } = useMarket();
  const [decisions, setDecisions] = useState({});
  const [error, setError] = useState("");

  const stall = stalls.find((item) => item.id === order.stallId);
  const isWaitingForMe = order.status === STATUS.AWAITING_CUSTOMER;
  const substitutes = isWaitingForMe ? order.lines.filter((line) => line.substitute) : [];
  const message = getMessage(order, stall, now);

  // The order as it would be with the answers picked so far.
  const preview = {
    ...order,
    lines: order.lines.map((line) =>
      isWaitingForMe && line.substitute
        ? { ...line, substitute: { ...line.substitute, decision: decisions[line.id] ?? "pending" } }
        : line
    ),
  };
  const allDecided = substitutes.every((line) => decisions[line.id]);

  async function change(rule) {
    const result = await changeOrder(order.id, "customer", rule);
    setError(result.ok ? "" : result.error);
  }

  return (
    <View>
      {message && <Notice {...message} />}

      {isWaitingForMe && (
        <>
          <Notice
            kind="attention"
            title={`Please reply within ${minutesLeft(order.customerReplyBy, now)} min`}
            text={
              order.noReplyChoice === NO_REPLY.KEEP_AVAILABLE
                ? "Some items ran out. If you do not reply, the stall will prepare only the items it has, without any substitute, as you chose at checkout."
                : "Some items ran out. If you do not reply, the whole order is cancelled, as you chose at checkout."
            }
          />
          {substitutes.map((line) => {
            const oldPrice = line.unitPrice * line.quantity;
            const newPrice = line.substitute.unitPrice * line.quantity;
            const difference = newPrice - oldPrice;
            return (
              <View key={line.id} style={styles.card}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <View style={{ opacity: 0.4 }}>
                    <ItemPicture item={line} size={56} />
                  </View>
                  <MaterialIcons name="arrow-forward" size={24} color={colors.muted} />
                  <ItemPicture item={line.substitute} size={56} />
                </View>
                <Text style={styles.strong}>
                  {line.substitute.name} instead of {line.name}?
                </Text>
                <Text style={styles.text}>
                  {line.quantity} × {formatNaira(line.substitute.unitPrice)} {line.substitute.unit} ={" "}
                  {formatNaira(newPrice)}
                </Text>
                <Text style={styles.muted}>
                  {difference === 0
                    ? "Same price as before"
                    : `${formatNaira(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than before`}
                </Text>
                <Choice
                  inline
                  options={[
                    { value: "accepted", label: "Accept" },
                    { value: "declined", label: "Leave it out" },
                  ]}
                  value={decisions[line.id]}
                  onChange={(value) => setDecisions({ ...decisions, [line.id]: value })}
                />
              </View>
            );
          })}
        </>
      )}

      <Notice kind="error" text={error} />
      <OrderLines order={preview} />

      {isWaitingForMe && (
        <Button
          title={
            allDecided
              ? `Confirm new total: ${formatNaira(getTotal(preview))}`
              : "Answer every substitute to continue"
          }
          disabled={!allDecided}
          onPress={() => change((current, time) => replyToChanges(current, decisions, time))}
        />
      )}
      {!isWaitingForMe && getTotal(order) !== getOriginalTotal(order) && (
        <Text style={styles.muted}>The total changed because some items were not available.</Text>
      )}
      {canCancel(order, "customer") && (
        <ConfirmButton
          title="Cancel order"
          question="Cancel this order? The stall will stop working on it."
          confirmTitle="Yes, cancel it"
          onConfirm={() => change((current, time) => cancelOrder(current, "customer", "", time))}
        />
      )}
    </View>
  );
}
