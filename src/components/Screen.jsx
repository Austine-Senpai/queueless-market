import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import Notice from "./Notice";

/**
 * The frame around every page: scrolling, side margins and connection warnings.
 * @param hero    drawn across the full width, above the page content
 * @param footer  stays at the bottom while the page scrolls
 */
export default function Screen({ children, hero, footer }) {
  const { isOnline, saveError, user } = useMarket();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      {!isOnline && (
        <View style={{ backgroundColor: colors.text, padding: 10 }} accessibilityRole="alert">
          <Text style={{ color: colors.onPrimary, textAlign: "center", fontSize: 14 }}>
            {user?.role === "vendor"
              ? "Offline. You cannot answer or update orders until you reconnect."
              : "Offline. New orders are saved on this phone and sent when you reconnect."}
          </Text>
        </View>
      )}
      <ScrollView keyboardShouldPersistTaps="handled">
        {hero}
        <View style={styles.content}>
          {saveError && (
            <Notice
              kind="error"
              title="Not saved"
              text="This phone could not save your latest change. Free some storage, then try again."
            />
          )}
          {children}
        </View>
      </ScrollView>
      {footer ? (
        <View
          style={{
            backgroundColor: colors.card,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingTop: 10,
            paddingBottom: 10 + insets.bottom,
          }}
        >
          <View style={{ width: "100%", maxWidth: 640, alignSelf: "center", paddingHorizontal: 16 }}>
            {footer}
          </View>
        </View>
      ) : null}
    </View>
  );
}
