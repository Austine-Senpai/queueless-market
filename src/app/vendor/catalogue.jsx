import { useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import Notice from "../../components/Notice";
import Screen from "../../components/Screen";
import { colors, styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { formatNaira } from "../../logic/format";

export default function Catalogue() {
  const { items, ownStall, saveItem } = useMarket();
  const router = useRouter();
  const [error, setError] = useState("");

  if (!ownStall) {
    return (
      <Screen>
        <EmptyState title="Create your stall first" text="Then you can add what you sell.">
          <Button title="Create my stall" onPress={() => router.navigate("/vendor/stall")} />
        </EmptyState>
      </Screen>
    );
  }

  const mine = items.filter((item) => item.stallId === ownStall.id);

  async function toggle(item) {
    const result = await saveItem(item.id, { available: !item.available });
    setError(result.ok ? "" : result.error);
  }

  function open(itemId) {
    router.push({ pathname: "/item/[itemId]", params: { itemId } });
  }

  return (
    <Screen>
      <Notice kind="error" text={error} />
      {mine.length > 0 && (
        <Text style={styles.muted}>Switch an item off as soon as it runs out. Tap a name to edit it.</Text>
      )}
      <Button title="Add an item" onPress={() => open("new")} />
      <View style={{ height: 16 }} />

      {mine.map((item) => (
        <View key={item.id} style={[styles.card, styles.row]}>
          <Pressable
            style={[styles.fill, { minHeight: 48, justifyContent: "center" }]}
            onPress={() => open(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.name}`}
          >
            <Text style={styles.strong}>{item.name}</Text>
            <Text style={styles.muted}>
              {formatNaira(item.price)} {item.unit}
            </Text>
          </Pressable>
          <View style={{ alignItems: "center" }}>
            <Switch
              value={item.available}
              onValueChange={() => toggle(item)}
              accessibilityLabel={`${item.name} available`}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor={colors.card}
              activeThumbColor={colors.card}
            />
            <Text style={styles.muted}>{item.available ? "Available" : "Run out"}</Text>
          </View>
        </View>
      ))}
      {mine.length === 0 && (
        <EmptyState title="Nothing on sale yet" text="Add your first item so customers can see your stall." />
      )}
    </Screen>
  );
}
