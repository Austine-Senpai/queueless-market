import { Text, View } from "react-native";
import { STATUS_INFO } from "../constants/orderStatus";
import { styles } from "../constants/styles";
import { formatTime } from "../logic/format";

const WHO = { customer: "Customer", vendor: "Stall", system: "Automatic" };

export default function OrderHistory({ history }) {
  return (
    <View>
      <Text style={styles.subheading}>What has happened</Text>
      {history.map((event, index) => (
        <View key={index} style={{ flexDirection: "row", gap: 12, marginBottom: 8 }}>
          <Text style={[styles.muted, { width: 70 }]}>{formatTime(event.at)}</Text>
          <View style={styles.fill}>
            <Text style={styles.text}>{STATUS_INFO[event.status].label}</Text>
            <Text style={styles.muted}>
              {WHO[event.by]}
              {event.note ? `: ${event.note}` : ""}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}
