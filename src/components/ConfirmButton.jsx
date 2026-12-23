import { useState } from "react";
import { Text, View } from "react-native";
import { styles } from "../constants/styles";
import Button from "./Button";

// For actions that cannot be undone: the first tap asks, the second one acts.
export default function ConfirmButton({ title, question, confirmTitle, onConfirm }) {
  const [asking, setAsking] = useState(false);

  if (!asking) return <Button title={title} kind="danger" onPress={() => setAsking(true)} />;

  async function confirm() {
    await onConfirm();
    setAsking(false);
  }

  return (
    <View style={[styles.card, { marginTop: 10 }]}>
      <Text style={styles.text}>{question}</Text>
      <Button title={confirmTitle} kind="danger" onPress={confirm} />
      <Button title="Go back" kind="secondary" onPress={() => setAsking(false)} />
    </View>
  );
}
