import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { colors, headingFont, styles } from "../constants/styles";
import { formatNaira, formatTime, minutesLeft } from "../logic/format";
import { STATUS, getTotal } from "../logic/orderRules";
import { useMarket } from "../context/MarketContext";
import { PictureRow } from "./ItemPicture";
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
        local.card,
        pressed && styles.cardPressed,
        deadline && { borderColor: colors.accent },
      ]}
    >
      <View style={{ padding: 14 }}>
        <View style={styles.row}>
          <PictureRow items={order.lines} />
          <StatusBadge status={order.status} />
        </View>
        <View style={[styles.row, { marginTop: 10 }]}>
          <Text style={[local.name, styles.fill]}>
            {role === "vendor" ? order.customerName : order.stallName}
          </Text>
          <Text style={[styles.money, { fontSize: 18 }]}>{formatNaira(getTotal(order))}</Text>
        </View>
        <Text style={styles.muted}>
          Order #{order.number}, {order.lines.length} {order.lines.length === 1 ? "item" : "items"},
          collect at {formatTime(order.collectAt)}
        </Text>
      </View>
      {deadline && (
        <View style={local.deadline}>
          <MaterialIcons name="timer" size={20} color={colors.text} />
          <Text style={styles.strong}>Reply within {minutesLeft(deadline, now)} min</Text>
        </View>
      )}
    </Pressable>
  );
}

const local = StyleSheet.create({
  card: { padding: 0, overflow: "hidden" },
  name: { ...headingFont, fontSize: 20, lineHeight: 26, color: colors.text },
  deadline: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.accent },
});
