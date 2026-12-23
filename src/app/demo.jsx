import { Text, View } from "react-native";
import Button from "../components/Button";
import ConfirmButton from "../components/ConfirmButton";
import Screen from "../components/Screen";
import { styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import { formatTime } from "../logic/format";

// Not part of the product. These controls stand in for things that are hard to
// produce on demand: a lost connection and ten minutes of silence.
export default function DemoTools() {
  const { user, now, isOnline, skippedMinutes, setOnline, skipTime, resetData } = useMarket();

  return (
    <Screen>
      <Text style={styles.text}>
        For testing and demonstration only. A released app would not have this page.
      </Text>

      {user && (
        <View style={[styles.card, { marginTop: 16 }]}>
          <Text style={styles.strong}>{user.name} is {isOnline ? "online" : "offline"}</Text>
          <Text style={styles.muted}>Only this account is affected.</Text>
          <Button
            title={isOnline ? "Go offline" : "Reconnect"}
            kind="secondary"
            onPress={() => setOnline(!isOnline)}
          />
        </View>
      )}

      <View style={[styles.card, { marginTop: 16 }]}>
        <Text style={styles.strong}>App time: {formatTime(now)}</Text>
        <Text style={styles.muted}>{skippedMinutes} minutes ahead of the real clock</Text>
        <Button title="Skip 5 minutes" kind="secondary" onPress={() => skipTime(5)} />
        <Button title="Skip 60 minutes" kind="secondary" onPress={() => skipTime(60)} />
      </View>

      <ConfirmButton
        title="Reset sample data"
        question="Remove everything on this phone and start again with the sample data?"
        confirmTitle="Yes, reset"
        onConfirm={resetData}
      />
    </Screen>
  );
}
