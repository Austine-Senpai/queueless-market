import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import EmptyState from "../../components/EmptyState";
import Field from "../../components/Field";
import Screen from "../../components/Screen";
import { colors, styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { formatNaira } from "../../logic/format";

export default function Stalls() {
  const { stalls, items } = useMarket();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();

  const results = stalls
    .map((stall) => {
      const available = items.filter((item) => item.stallId === stall.id && item.available);
      return {
        stall,
        count: available.length,
        matches: query ? available.filter((item) => item.name.toLowerCase().includes(query)) : [],
      };
    })
    // A stall with nothing to sell is not ready to be shown.
    .filter(({ count }) => count > 0)
    .filter(
      ({ stall, matches }) =>
        !query || matches.length > 0 || stall.name.toLowerCase().includes(query)
    )
    .sort((a, b) => Number(b.stall.isOpen) - Number(a.stall.isOpen));

  return (
    <Screen>
      <Field
        label="Find a stall or an item"
        value={search}
        onChangeText={setSearch}
        placeholder="e.g. tomatoes"
      />
      <View style={{ height: 16 }} />

      {results.map(({ stall, count, matches }) => (
        <Pressable
          key={stall.id}
          accessibilityRole="button"
          accessibilityLabel={`Open ${stall.name}`}
          onPress={() => router.push({ pathname: "/stall/[stallId]", params: { stallId: stall.id } })}
          style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        >
          <View style={styles.row}>
            <Text style={[styles.strong, styles.fill, { fontSize: 18 }]}>{stall.name}</Text>
            <Text style={{ fontWeight: "700", color: stall.isOpen ? colors.primary : colors.danger }}>
              {stall.isOpen ? "Open" : "Closed"}
            </Text>
          </View>
          {stall.description ? <Text style={styles.text}>{stall.description}</Text> : null}
          <Text style={styles.muted}>
            {stall.location} · {count} {count === 1 ? "item" : "items"} available
          </Text>
          {matches.map((item) => (
            <View key={item.id} style={[styles.row, { marginTop: 6 }]}>
              <View style={styles.fill}>
                <Text style={styles.text}>{item.name}</Text>
                {item.runningLow && <Text style={styles.warning}>Running low</Text>}
              </View>
              <Text style={styles.money}>
                {formatNaira(item.price)} {item.unit}
              </Text>
            </View>
          ))}
        </Pressable>
      ))}

      {results.length === 0 && (
        <EmptyState
          title={query ? `Nothing found for "${search.trim()}"` : "No stalls yet"}
          text={
            query
              ? "No stall has this available now. Check the spelling or try another item."
              : "Stalls appear here once they have items to sell."
          }
        />
      )}
    </Screen>
  );
}
