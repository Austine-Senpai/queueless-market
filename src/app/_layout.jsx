import { ActivityIndicator, Text, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Gabarito_800ExtraBold } from "@expo-google-fonts/gabarito/800ExtraBold";
import Button from "../components/Button";
import { colors, styles } from "../constants/styles";
import { headerOptions } from "../constants/tabs";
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
  // If the font cannot be read, the app still opens with the phone's own font.
  const [fontLoaded, fontError] = useFonts({ Gabarito: Gabarito_800ExtraBold });
  const { isLoading, loadError, retryLoad, resetData, user } = useMarket();

  if (isLoading || (!fontLoaded && !fontError)) {
    return (
      <View style={[styles.center, { backgroundColor: colors.primary }]}>
        <ActivityIndicator size="large" color={colors.onPrimary} />
        <Text style={[styles.muted, { marginTop: 12, color: colors.onPrimary }]}>Opening the market...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={[styles.screen, styles.center]}>
        <StatusBar style="dark" />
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
        ...headerOptions,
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
