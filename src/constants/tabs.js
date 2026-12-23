import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "./styles";

// Shared by the customer and vendor tab bars.
export function useTabOptions() {
  const insets = useSafeAreaInsets(); // room for the phone's own navigation bar
  return {
    headerStyle: { backgroundColor: colors.primary },
    headerTintColor: colors.onPrimary,
    headerTitleStyle: { fontWeight: "700" },
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { height: 62 + insets.bottom, paddingTop: 4, paddingBottom: 6 + insets.bottom },
    tabBarLabelStyle: { fontSize: 12, lineHeight: 17, fontWeight: "600" },
    tabBarBadgeStyle: { backgroundColor: colors.attention, color: colors.text, fontWeight: "700" },
  };
}
