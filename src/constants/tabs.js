import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, headingFont } from "./styles";

// The red bar at the top of every page.
export const headerOptions = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.onPrimary,
  headerTitleStyle: { ...headingFont, fontSize: 22 },
  headerShadowVisible: false,
};

// Shared by the customer and vendor tab bars.
export function useTabOptions() {
  const insets = useSafeAreaInsets(); // room for the phone's own navigation bar
  return {
    ...headerOptions,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { height: 72 + insets.bottom, paddingTop: 6, paddingBottom: 6 + insets.bottom, borderTopColor: colors.border },
    tabBarLabelStyle: { fontSize: 12, lineHeight: 17, fontWeight: "600" },
    tabBarBadgeStyle: { backgroundColor: colors.accent, color: colors.text, fontWeight: "700" },
  };
}
