import { View } from "react-native";
import { colors } from "../constants/styles";

const STRIPES = 12;

// The striped edge of a market stall's awning, as on the app icon. Plain views,
// so it costs an old phone almost nothing to draw.
export default function Awning({ color, stripe = colors.card, height = 24 }) {
  return (
    // Moved up by 1 so no thin line shows between it and the colour above.
    <View style={{ flexDirection: "row", marginTop: -1 }} aria-hidden>
      {Array.from({ length: STRIPES }, (_, index) => (
        <View
          key={index}
          style={{
            flex: 1,
            height,
            backgroundColor: index % 2 === 0 ? color : stripe,
            borderBottomLeftRadius: height,
            borderBottomRightRadius: height,
          }}
        />
      ))}
    </View>
  );
}
