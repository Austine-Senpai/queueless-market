import { Tabs } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useTabOptions } from "../../constants/tabs";
import { useMarket } from "../../context/MarketContext";
import { STATUS } from "../../logic/orderRules";

const icon = (name) =>
  function TabIcon({ color, size }) {
    return <MaterialIcons name={name} color={color} size={size} />;
  };

export default function VendorTabs() {
  const { orders, ownStall } = useMarket();
  const newOrders = orders.filter(
    (order) => order.stallId === ownStall?.id && order.status === STATUS.PLACED
  ).length;

  return (
    <Tabs screenOptions={useTabOptions()}>
      <Tabs.Screen
        name="index"
        options={{ title: "Orders", tabBarIcon: icon("receipt-long"), tabBarBadge: newOrders || undefined }}
      />
      <Tabs.Screen name="catalogue" options={{ title: "Items", tabBarIcon: icon("list-alt") }} />
      <Tabs.Screen name="stall" options={{ title: "My stall", tabBarIcon: icon("storefront") }} />
      <Tabs.Screen name="account" options={{ title: "Account", tabBarIcon: icon("person") }} />
    </Tabs>
  );
}
