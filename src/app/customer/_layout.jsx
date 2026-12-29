import { Tabs } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useTabOptions } from "../../constants/tabs";
import { useMarket } from "../../context/MarketContext";
import { STATUS } from "../../logic/orderRules";

const icon = (name) =>
  function TabIcon({ color, size }) {
    return <MaterialIcons name={name} color={color} size={size} />;
  };

export default function CustomerTabs() {
  const { user, orders, outbox, baskets } = useMarket();

  // Orders that will change if this customer does nothing.
  const needReply =
    orders.filter(
      (order) => order.customerId === user?.id && order.status === STATUS.AWAITING_CUSTOMER
    ).length + outbox.filter((request) => request.problem).length;
  const basketCount = Object.keys(baskets).length;

  return (
    <Tabs screenOptions={useTabOptions()}>
      <Tabs.Screen name="index" options={{ title: "Stalls", headerTitle: `Hello, ${user?.name.split(" ")[0]}`, tabBarIcon: icon("storefront") }} />
      <Tabs.Screen
        name="basket"
        options={{ title: "Basket", tabBarIcon: icon("shopping-basket"), tabBarBadge: basketCount || undefined }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: "My orders", tabBarIcon: icon("receipt-long"), tabBarBadge: needReply || undefined }}
      />
      <Tabs.Screen name="account" options={{ title: "Account", tabBarIcon: icon("person") }} />
    </Tabs>
  );
}
