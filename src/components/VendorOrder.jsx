import { useState } from "react";
import { Text, View } from "react-native";
import { styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import { formatNaira, formatTime, minutesLeft } from "../logic/format";
import {
  NO_REPLY, STATUS, advanceOrder, canCancel, cancelOrder, getNextStep,
  markNotCollected, rejectOrder, respondToOrder,
} from "../logic/orderRules";
import Button from "./Button";
import Choice from "./Choice";
import Field from "./Field";
import ItemPicture from "./ItemPicture";
import Notice from "./Notice";
import OrderLines from "./OrderLines";

const NEXT_STEP_TITLE = {
  PREPARING: "Start preparing",
  READY: "Mark as ready to collect",
  COLLECTED: "Customer has collected it",
};

export default function VendorOrder({ order }) {
  const { now, items, changeOrder } = useMarket();
  const [answers, setAnswers] = useState({}); // { lineId: { available, substitute } }
  const [reason, setReason] = useState("");
  const [isClosing, setIsClosing] = useState(false); // rejecting or cancelling
  const [error, setError] = useState("");

  const isNew = order.status === STATUS.PLACED;
  const nextStep = getNextStep(order);
  const anyMissing = Object.values(answers).some((answer) => !answer.available);
  const canClose = isNew || canCancel(order, "vendor");

  // Only things this stall has now, and that are not already in the order.
  const possibleSubstitutes = items.filter(
    (item) =>
      item.stallId === order.stallId &&
      item.available &&
      !order.lines.some((line) => line.itemId === item.id)
  );

  function setAnswer(lineId, answer) {
    setAnswers({ ...answers, [lineId]: answer });
  }

  async function change(rule) {
    const result = await changeOrder(order.id, "vendor", rule);
    setError(result.ok ? "" : result.error);
    if (result.ok) setIsClosing(false);
  }

  return (
    <View>
      {isNew && (
        <>
          <Notice
            kind="attention"
            title={`Answer within ${minutesLeft(order.vendorReplyBy, now)} min`}
            text="Mark anything you do not have, then send your answer."
          />
          {order.lines.map((line) => {
            const answer = answers[line.id] ?? { available: true, substitute: null };
            return (
              <View key={line.id} style={styles.card}>
                <View style={styles.row}>
                  <ItemPicture item={line} size={48} radius={12} />
                  <Text style={[styles.strong, styles.fill]}>
                    {line.quantity} × {line.name}
                  </Text>
                  <Text style={styles.money}>{formatNaira(line.unitPrice * line.quantity)}</Text>
                </View>
                <Choice
                  inline
                  options={[
                    { value: true, label: "I have it" },
                    { value: false, label: "Not available" },
                  ]}
                  value={answer.available}
                  onChange={(available) => setAnswer(line.id, { available, substitute: null })}
                />
                {!answer.available && (
                  <Choice
                    label="Offer something instead?"
                    options={[
                      { value: null, label: "No substitute" },
                      ...possibleSubstitutes.map((item) => ({
                        value: item.id,
                        label: item.name,
                        detail: `${formatNaira(item.price)} ${item.unit}`,
                      })),
                    ]}
                    value={answer.substitute?.id ?? null}
                    onChange={(id) =>
                      setAnswer(line.id, {
                        available: false,
                        substitute: possibleSubstitutes.find((item) => item.id === id) ?? null,
                      })
                    }
                  />
                )}
              </View>
            );
          })}
        </>
      )}

      {order.status === STATUS.AWAITING_CUSTOMER && (
        <Notice
          kind="info"
          title={`Waiting for the customer: ${minutesLeft(order.customerReplyBy, now)} min left`}
          text={
            order.noReplyChoice === NO_REPLY.KEEP_AVAILABLE
              ? "If they do not reply, prepare only the available items. Do not start yet."
              : "If they do not reply, the order is cancelled. Do not start yet."
          }
        />
      )}
      {order.status === STATUS.READY && (
        <Notice
          kind="success"
          title={`Hold until ${formatTime(order.holdUntil)}`}
          text={`Check that the customer shows order number ${order.number}.`}
        />
      )}

      <Notice kind="error" text={error} />
      {!isNew && <OrderLines order={order} />}

      {isNew && (
        <Button
          title={anyMissing ? "Send changes to customer" : "Accept order"}
          onPress={() => change((current, time) => respondToOrder(current, answers, time))}
        />
      )}
      {nextStep && (
        <Button
          title={NEXT_STEP_TITLE[nextStep]}
          onPress={() => change((current, time) => advanceOrder(current, nextStep, time))}
        />
      )}
      {order.status === STATUS.READY && now >= order.holdUntil && (
        <Button
          kind="danger"
          title="Customer did not come"
          onPress={() => change(markNotCollected)}
        />
      )}

      {canClose && !isClosing && (
        <Button
          kind="danger"
          title={isNew ? "Reject order" : "Cancel order"}
          onPress={() => setIsClosing(true)}
        />
      )}
      {canClose && isClosing && (
        <View style={[styles.card, { marginTop: 10 }]}>
          <Field
            label="Reason (the customer will see this)"
            value={reason}
            onChangeText={setReason}
            placeholder="e.g. Closing early today"
            maxLength={100}
          />
          <Button
            kind="danger"
            title={isNew ? "Reject this order" : "Cancel this order"}
            onPress={() =>
              change((current, time) =>
                isNew
                  ? rejectOrder(current, reason, time)
                  : cancelOrder(current, "vendor", reason, time)
              )
            }
          />
          <Button kind="secondary" title="Go back" onPress={() => setIsClosing(false)} />
        </View>
      )}
    </View>
  );
}
