import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import Button from "../../components/Button";
import ConfirmButton from "../../components/ConfirmButton";
import EmptyState from "../../components/EmptyState";
import Notice from "../../components/Notice";
import OrderCard from "../../components/OrderCard";
import Screen from "../../components/Screen";
import { styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { STATUS, getRoleInOrder, isClosed } from "../../logic/orderRules";

export default function MyOrders() {
  const { user, orders, stalls, outbox, returnToBasket, discardSaved } = useMarket();
  const router = useRouter();

  const mine = orders.filter((order) => getRoleInOrder(user, order, stalls) === "customer");
  const needsReply = (order) => order.status === STATUS.AWAITING_CUSTOMER;
  const active = mine
    .filter((order) => !isClosed(order))
    .sort((a, b) => Number(needsReply(b)) - Number(needsReply(a)));
  const closed = mine.filter(isClosed);

  function review(request) {
    returnToBasket(request.requestId);
    router.push({ pathname: "/checkout/[stallId]", params: { stallId: request.stallId } });
  }

  return (
    <Screen>
      {outbox.map((request) => (
        <View key={request.requestId} style={styles.card}>
          <Text style={styles.strong}>
            {stalls.find((stall) => stall.id === request.stallId)?.name}
          </Text>
          {request.problem ? (
            <Notice kind="error" title="Not sent" text={request.problem} />
          ) : (
            <Notice kind="attention" title="Saved, not sent yet" text="The stall has not seen this order. It is sent when you reconnect." />
          )}
          <Button title="Put back in basket" kind="secondary" onPress={() => review(request)} />
          <ConfirmButton
            title="Delete saved order"
            question="Delete this saved order? It was never sent to the stall."
            confirmTitle="Yes, delete it"
            onConfirm={() => discardSaved(request.requestId)}
          />
        </View>
      ))}

      {active.map((order) => (
        <OrderCard key={order.id} order={order} role="customer" />
      ))}
      {closed.length > 0 && <Text style={styles.subheading}>Past orders</Text>}
      {closed.map((order) => (
        <OrderCard key={order.id} order={order} role="customer" />
      ))}
      {mine.length + outbox.length === 0 && (
        <EmptyState title="No orders yet" text="When you order from a stall, you can follow it here." />
      )}
    </Screen>
  );
}
