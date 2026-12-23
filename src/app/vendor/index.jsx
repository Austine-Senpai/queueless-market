import { Text } from "react-native";
import { useRouter } from "expo-router";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import OrderCard from "../../components/OrderCard";
import Screen from "../../components/Screen";
import { styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { STATUS, getRoleInOrder, isClosed } from "../../logic/orderRules";

export default function VendorOrders() {
  const { user, orders, stalls, ownStall } = useMarket();
  const router = useRouter();

  if (!ownStall) {
    return (
      <Screen>
        <EmptyState title="Set up your stall" text="Customers can find you after you add your stall and items.">
          <Button title="Create my stall" onPress={() => router.navigate("/vendor/stall")} />
        </EmptyState>
      </Screen>
    );
  }

  const mine = orders.filter((order) => getRoleInOrder(user, order, stalls) === "vendor");
  // New orders first, the one that runs out of time soonest at the top.
  const fresh = mine
    .filter((order) => order.status === STATUS.PLACED)
    .sort((a, b) => a.vendorReplyBy - b.vendorReplyBy);
  // Then current work, in the order customers will arrive.
  const working = mine
    .filter((order) => order.status !== STATUS.PLACED && !isClosed(order))
    .sort((a, b) => a.collectAt - b.collectAt);
  const closed = mine.filter(isClosed);

  const sections = [
    { title: "New: answer these", orders: fresh },
    { title: "In progress", orders: working },
    { title: "Finished", orders: closed },
  ];

  return (
    <Screen>
      {mine.length === 0 && (
        <EmptyState
          title="No orders yet"
          text={ownStall.isOpen ? "New orders appear here." : "Your stall is closed. Open it in My stall to receive orders."}
        />
      )}
      {sections.map((section) =>
        section.orders.length === 0 ? null : (
          <Section key={section.title} {...section} />
        )
      )}
    </Screen>
  );
}

function Section({ title, orders }) {
  return (
    <>
      <Text style={[styles.subheading, { marginTop: 8 }]}>{title}</Text>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} role="vendor" />
      ))}
    </>
  );
}
