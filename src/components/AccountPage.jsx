import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { styles } from "../constants/styles";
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
      <View style={styles.card}>
        <Text style={styles.heading}>{user?.name}</Text>
        <Text style={styles.text}>{user?.phone}</Text>
        <Text style={styles.muted}>
          {user?.role === "vendor" ? "Vendor account" : "Customer account"}
        </Text>
      </View>
      <Button title="Demo tools" kind="secondary" onPress={() => router.push("/demo")} />
      <Button title="Sign out" kind="danger" onPress={leave} />
    </Screen>
  );
}
