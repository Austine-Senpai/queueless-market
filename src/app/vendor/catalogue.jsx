import { useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Button from "../../components/Button";
import CheckBox from "../../components/CheckBox";
import EmptyState from "../../components/EmptyState";
import ItemPicture from "../../components/ItemPicture";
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

  async function change(item, changes) {
    const result = await saveItem(item.id, changes);
    setError(result.ok ? "" : result.error);
  }

  function open(itemId) {
    router.push({ pathname: "/item/[itemId]", params: { itemId } });
  }

  return (
    <Screen>
      <Notice kind="error" text={error} />
      {mine.length > 0 && (
        <Text style={styles.muted}>Switch an item off as soon as it runs out. Tick Running low to warn customers before then. Tap a name to edit it.</Text>
      )}
      <Button title="Add an item" onPress={() => open("new")} />
      <View style={{ height: 16 }} />

      {mine.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.row}>
            <Pressable
              style={[styles.fill, { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12 }]}
              onPress={() => open(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${item.name}`}
            >
              <View style={!item.available && { opacity: 0.4 }}>
                <ItemPicture item={item} size={56} />
              </View>
              <View style={styles.fill}>
                <Text style={styles.strong}>{item.name}</Text>
                <Text style={styles.muted}>
                  {formatNaira(item.price)} {item.unit}
                </Text>
              </View>
            </Pressable>
            <View style={{ alignItems: "center" }}>
              <Switch
                value={item.available}
                // New stock has arrived or none is left, so "low" no longer applies.
                onValueChange={(available) => change(item, { available, runningLow: false })}
                accessibilityLabel={`${item.name} available`}
                trackColor={{ true: colors.info, false: colors.border }}
                thumbColor={colors.card}
                activeThumbColor={colors.card}
              />
              <Text style={styles.muted}>{item.available ? "Available" : "Run out"}</Text>
            </View>
          </View>
          {item.available && (
            <CheckBox
              label="Running low"
              name={`${item.name} running low`}
              checked={Boolean(item.runningLow)}
              onChange={(runningLow) => change(item, { runningLow })}
            />
          )}
        </View>
      ))}
      {mine.length === 0 && (
        <EmptyState title="Nothing on sale yet" text="Add your first item so customers can see your stall." />
      )}
    </Screen>
  );
}
