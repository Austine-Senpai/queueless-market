import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Awning from "../../components/Awning";
import EmptyState from "../../components/EmptyState";
import ItemPicture from "../../components/ItemPicture";
import Screen from "../../components/Screen";
import StallCard from "../../components/StallCard";
import { colors, headingFont, styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";

const PICKS_PER_STALL = 4;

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
        available,
        matches: query ? available.filter((item) => item.name.toLowerCase().includes(query)) : [],
      };
    })
    // A stall with nothing to sell is not ready to be shown.
    .filter(({ available }) => available.length > 0)
    .filter(
      ({ stall, matches }) =>
        !query || matches.length > 0 || stall.name.toLowerCase().includes(query)
    );

  const sections = [
    { title: "Open now", results: results.filter(({ stall }) => stall.isOpen) },
    { title: "Closed for now", results: results.filter(({ stall }) => !stall.isOpen) },
  ];

  // A few things on sale right now, as one-tap searches.
  const picks = sections[0].results.flatMap(({ available }) => available.slice(0, PICKS_PER_STALL));

  return (
    <Screen hero={<SearchHero search={search} onChange={setSearch} />}>
      {!query && picks.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -16 }}
          contentContainerStyle={local.picks}
        >
          {picks.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setSearch(item.name)}
              accessibilityRole="button"
              accessibilityLabel={`Find ${item.name}`}
              style={({ pressed }) => [local.pick, pressed && { opacity: 0.6 }]}
            >
              <ItemPicture item={item} size={72} radius={36} />
              <Text style={local.pickText} numberOfLines={2}>
                {item.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {sections.map(
        (section) =>
          section.results.length > 0 && (
            <View key={section.title}>
              <Text style={[styles.subheading, { marginTop: 8 }]}>{section.title}</Text>
              {section.results.map((result) => (
                <StallCard
                  key={result.stall.id}
                  {...result}
                  onPress={() =>
                    router.push({ pathname: "/stall/[stallId]", params: { stallId: result.stall.id } })
                  }
                />
              ))}
            </View>
          )
      )}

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

function SearchHero({ search, onChange }) {
  return (
    <View>
      <View style={{ backgroundColor: colors.primary }}>
        <View style={local.hero}>
          <Text style={local.question}>What do you need today?</Text>
          <View style={local.searchBox}>
            <MaterialIcons name="search" size={26} color={colors.primary} />
            <TextInput
              accessibilityLabel="Find a stall or an item"
              placeholder="Find a stall or an item"
              placeholderTextColor={colors.muted}
              value={search}
              onChangeText={onChange}
              style={local.searchInput}
            />
            {search ? (
              <Pressable
                onPress={() => onChange("")}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                style={local.clear}
              >
                <MaterialIcons name="close" size={22} color={colors.muted} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
      <Awning color={colors.primary} stripe={colors.accent} height={28} />
    </View>
  );
}

const local = StyleSheet.create({
  hero: { width: "100%", maxWidth: 640, alignSelf: "center", paddingHorizontal: 16, paddingTop: 4, paddingBottom: 18 },
  question: { ...headingFont, fontSize: 32, lineHeight: 38, color: colors.onPrimary, marginBottom: 14 },
  searchBox: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 16, borderRadius: 27, backgroundColor: colors.card },
  searchInput: { flex: 1, minWidth: 0, minHeight: 54, fontSize: 17, color: colors.text, outlineStyle: "solid", outlineWidth: 0 },
  clear: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  picks: { gap: 8, paddingHorizontal: 16, paddingBottom: 14 },
  pick: { width: 80, alignItems: "center" },
  pickText: { fontSize: 14, lineHeight: 18, fontWeight: "600", color: colors.text, textAlign: "center", marginTop: 6 },
});
