import { ActivityIndicator, Text, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Button from "../components/Button";
import { colors, styles } from "../constants/styles";
import { MarketProvider, useMarket } from "../context/MarketContext";

export default function RootLayout() {
  return (
    <MarketProvider>
      <StatusBar style="light" />
      <Navigation />
    </MarketProvider>
  );
}

function Navigation() {
  const { isLoading, loadError, retryLoad, resetData, user } = useMarket();

  if (isLoading) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.muted, { marginTop: 12 }]}>Opening the market...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={[styles.heading, { textAlign: "center" }]}>Saved data could not be read</Text>
        <Text style={[styles.text, { textAlign: "center" }]}>
          Try again first. Starting over removes the orders saved on this phone.
        </Text>
        <Button title="Try again" onPress={retryLoad} />
        <Button title="Start over with sample data" kind="danger" onPress={resetData} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.onPrimary,
        headerTitleStyle: { fontWeight: "700" },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="demo" options={{ title: "Demo tools" }} />

      {/* A guard removes these pages completely for anyone else, so typing the
          address or using the back button cannot open them. */}
      <Stack.Protected guard={!user}>
        <Stack.Screen name="register" options={{ title: "Create account" }} />
      </Stack.Protected>

      <Stack.Protected guard={user?.role === "customer"}>
        <Stack.Screen name="customer" options={{ headerShown: false }} />
        <Stack.Screen name="stall/[stallId]" options={{ title: "Stall" }} />
        <Stack.Screen name="checkout/[stallId]" options={{ title: "Review and order" }} />
      </Stack.Protected>

      <Stack.Protected guard={user?.role === "vendor"}>
        <Stack.Screen name="vendor" options={{ headerShown: false }} />
        <Stack.Screen name="item/[itemId]" options={{ title: "Item" }} />
      </Stack.Protected>

      <Stack.Protected guard={Boolean(user)}>
        <Stack.Screen name="order/[orderId]" options={{ title: "Order" }} />
      </Stack.Protected>
    </Stack>
  );
}
