import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "../components/Button";
import Field from "../components/Field";
import Notice from "../components/Notice";
import Screen from "../components/Screen";
import StallFront from "../components/StallFront";
import { colors, headingFont, styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import { DEMO_ACCOUNTS } from "../data/sampleData";

const ON_THE_COUNTER = [{ name: "Tomato" }, { name: "Plantain" }, { name: "Jollof rice", isCooked: true }, { name: "Onion" }];

export default function SignIn() {
  const { user, signIn } = useMarket();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  if (user) return <Redirect href={user.role === "vendor" ? "/vendor" : "/customer"} />;

  function submit() {
    const result = signIn(phone, pin);
    setError(result.ok ? "" : result.error);
  }

  return (
    <Screen
      hero={
        <View>
          <View style={[local.hero, { paddingTop: insets.top + 32 }]}>
            <Text style={local.title}>QueueLess Market</Text>
            <Text style={local.tagline}>Order from the stall. Walk in when it is ready.</Text>
          </View>
          <StallFront
            color={colors.primary}
            stripe={colors.accent}
            awningHeight={30}
            size={78}
            items={ON_THE_COUNTER}
          />
        </View>
      }
    >
      <Field
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={11}
      />
      <Field
        label="4-digit PIN"
        value={pin}
        onChangeText={setPin}
        keyboardType="number-pad"
        maxLength={4}
        secureTextEntry
      />
      <Notice kind="error" text={error} />
      <Button title="Sign in" onPress={submit} />
      <Button title="Create an account" kind="secondary" onPress={() => router.push("/register")} />

      <Text style={styles.subheading}>Demo accounts</Text>
      <Text style={[styles.muted, { marginBottom: 8 }]}>
        Made-up people for testing. Tap one to fill in the form.
      </Text>
      {DEMO_ACCOUNTS.map((account) => (
        <Pressable
          key={account.id}
          accessibilityRole="button"
          accessibilityLabel={`Use ${account.name}`}
          onPress={() => {
            setPhone(account.phone);
            setPin(account.pin);
          }}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.cardPressed]}
        >
          <MaterialIcons name={account.role === "vendor" ? "storefront" : "person"} size={24} color={colors.primary} />
          <Text style={[styles.strong, styles.fill]}>{account.name}</Text>
          <Text style={styles.muted}>{account.role === "vendor" ? "Vendor" : "Customer"}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const local = StyleSheet.create({
  hero: { backgroundColor: colors.primary, alignItems: "center", paddingHorizontal: 16, paddingBottom: 20 },
  title: { ...headingFont, fontSize: 42, lineHeight: 48, color: colors.onPrimary, textAlign: "center" },
  tagline: { fontSize: 16, lineHeight: 23, color: colors.onPrimary, textAlign: "center", marginTop: 4 },
});
