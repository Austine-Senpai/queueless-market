import { ScrollView, Text, View } from "react-native";
import { colors, styles } from "../constants/styles";
import { useMarket } from "../context/MarketContext";
import Notice from "./Notice";

// The frame around every page: scrolling, side margins and connection warnings.
export default function Screen({ children, footer }) {
  const { isOnline, saveError, user } = useMarket();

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
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {saveError && (
          <Notice
            kind="error"
            title="Not saved"
            text="This phone could not save your latest change. Free some storage, then try again."
          />
        )}
        {children}
      </ScrollView>
      {footer}
    </View>
  );
}
