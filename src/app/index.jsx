import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "../components/Button";
import Field from "../components/Field";
import Notice from "../components/Notice";
import Screen from "../components/Screen";
import { colors, styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import { DEMO_ACCOUNTS } from "../data/sampleData";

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
    <Screen>
      <StatusBar style="dark" />
      <View style={{ paddingTop: insets.top + 24 }}>
        <Text style={[styles.heading, { fontSize: 32, color: colors.primary }]}>
          QueueLess Market
        </Text>
        <Text style={styles.text}>Order from the stall. Walk in when it is ready.</Text>
      </View>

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
          <Text style={styles.strong}>{account.name}</Text>
          <Text style={styles.muted}>{account.role === "vendor" ? "Vendor" : "Customer"}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}
