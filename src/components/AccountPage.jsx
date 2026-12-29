import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { colors, headingFont, styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import Button from "./Button";
import Screen from "./Screen";

export default function AccountPage() {
  const { user, signOut } = useMarket();
  const router = useRouter();

  function leave() {
    signOut();
    router.replace("/");
  }

  return (
    <Screen>
      <View style={local.person}>
        <View style={local.initial} aria-hidden>
          <Text style={local.initialText}>{user?.name[0]}</Text>
        </View>
        <View style={styles.fill}>
          <Text style={styles.heading}>{user?.name}</Text>
          <Text style={styles.text}>{user?.phone}</Text>
          <Text style={styles.muted}>
            {user?.role === "vendor" ? "Vendor account" : "Customer account"}
          </Text>
        </View>
      </View>
      <Button title="Demo tools" kind="secondary" onPress={() => router.push("/demo")} />
      <Button title="Sign out" kind="danger" onPress={leave} />
    </Screen>
  );
}

const local = StyleSheet.create({
  person: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 12 },
  initial: { width: 76, height: 76, borderRadius: 38, alignItems: "center", justifyContent: "center", backgroundColor: colors.accent },
  initialText: { ...headingFont, fontSize: 36, lineHeight: 42, color: colors.text },
});
