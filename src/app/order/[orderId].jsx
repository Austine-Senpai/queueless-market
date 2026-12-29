import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import CustomerOrder from "../../components/CustomerOrder";
import EmptyState from "../../components/EmptyState";
import OrderHistory from "../../components/OrderHistory";
import OrderProgress from "../../components/OrderProgress";
import Screen from "../../components/Screen";
import VendorOrder from "../../components/VendorOrder";
import { STATUS_INFO } from "../../constants/orderStatus";
import { headingFont } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { formatTime } from "../../logic/format";
import { getRoleInOrder } from "../../logic/orderRules";

export default function OrderPage() {
  const { orderId } = useLocalSearchParams();
  const { user, orders, stalls } = useMarket();

  const order = orders.find((item) => item.id === orderId);
  const role = getRoleInOrder(user, order, stalls);

  // The same message for "does not exist" and "not yours", so nobody can
  // find out which order numbers are real.
  if (!role) {
    return (
      <Screen>
        <EmptyState title="Order not found" text="Check your orders list. You can only open your own orders." />
      </Screen>
    );
  }

  const { label, color, background } = STATUS_INFO[order.status];

  return (
    <Screen>
      {/* The number is large because the customer shows it at the stall. */}
      <View style={[local.ticket, { backgroundColor: background }]}>
        <Text style={[local.number, { color }]}>#{order.number}</Text>
        <Text style={[local.status, { color }]}>{label}</Text>
        <Text style={[local.detail, { color }]}>
          {role === "vendor" ? order.customerName : order.stallName}, collection planned for{" "}
          {formatTime(order.collectAt)}
        </Text>
        <OrderProgress status={order.status} />
      </View>

      {role === "vendor" ? <VendorOrder order={order} /> : <CustomerOrder order={order} />}
      <OrderHistory history={order.history} />
    </Screen>
  );
}

const local = StyleSheet.create({
  ticket: { borderRadius: 20, padding: 18, marginBottom: 8 },
  number: { ...headingFont, fontSize: 48, lineHeight: 54 },
  status: { ...headingFont, fontSize: 24, lineHeight: 30 },
  detail: { fontSize: 15, lineHeight: 21 },
});
