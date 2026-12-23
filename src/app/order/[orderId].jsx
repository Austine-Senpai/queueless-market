import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import CustomerOrder from "../../components/CustomerOrder";
import EmptyState from "../../components/EmptyState";
import OrderHistory from "../../components/OrderHistory";
import Screen from "../../components/Screen";
import StatusBadge from "../../components/StatusBadge";
import VendorOrder from "../../components/VendorOrder";
import { styles } from "../../constants/styles";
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

  return (
    <Screen>
      <View style={styles.row}>
        <Text style={[styles.heading, { fontSize: 32 }]}>#{order.number}</Text>
        <StatusBadge status={order.status} />
      </View>
      <Text style={styles.text}>{role === "vendor" ? order.customerName : order.stallName}</Text>
      <Text style={[styles.muted, { marginBottom: 8 }]}>
        Collection planned for {formatTime(order.collectAt)}
      </Text>

      {role === "vendor" ? <VendorOrder order={order} /> : <CustomerOrder order={order} />}
      <OrderHistory history={order.history} />
    </Screen>
  );
}
