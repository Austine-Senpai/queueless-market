import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { colors, styles } from "../constants/styles";
import { formatNaira, formatTime, minutesLeft } from "../logic/format";
import { STATUS, getTotal } from "../logic/orderRules";
import { useMarket } from "../context/MarketContext";
import StatusBadge from "./StatusBadge";

// One order in a list. `role` decides whose name is shown and when it is urgent.
export default function OrderCard({ order, role }) {
  const router = useRouter();
  const { now } = useMarket();

  const deadline =
    role === "vendor" && order.status === STATUS.PLACED
      ? order.vendorReplyBy
      : role === "customer" && order.status === STATUS.AWAITING_CUSTOMER
        ? order.customerReplyBy
        : null;

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/order/[orderId]", params: { orderId: order.id } })}
      accessibilityRole="button"
      accessibilityLabel={`Open order ${order.number}`}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        deadline && { borderColor: colors.attention, borderWidth: 2 },
      ]}
    >
      <View style={styles.row}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: colors.text }}>#{order.number}</Text>
        <StatusBadge status={order.status} />
      </View>
      <View style={[styles.row, { marginTop: 8 }]}>
        <Text style={[styles.text, styles.fill]}>
          {role === "vendor" ? order.customerName : order.stallName}
        </Text>
        <Text style={styles.money}>{formatNaira(getTotal(order))}</Text>
      </View>
      <Text style={styles.muted}>
        {order.lines.length} {order.lines.length === 1 ? "item" : "items"} · collect at{" "}
        {formatTime(order.collectAt)}
      </Text>
      {deadline && (
        <Text style={[styles.strong, { marginTop: 6 }]}>
          Reply within {minutesLeft(deadline, now)} min
        </Text>
      )}
    </Pressable>
  );
}
