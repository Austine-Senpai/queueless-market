import { Text, View } from "react-native";
import { colors, styles } from "../constants/styles";
import { formatNaira } from "../logic/format";
import ItemPicture from "./ItemPicture";
import { getLineTotal, getOriginalTotal, getTotal } from "../logic/orderRules";

const DECISION_TEXT = {
  pending: "Substitute offered, not agreed yet",
  accepted: "Substitute accepted",
  declined: "Substitute not accepted",
};

// The bill. Anything that changed shows its old price crossed out.
export default function OrderLines({ order }) {
  const total = getTotal(order);
  const original = getOriginalTotal(order);

  return (
    <View style={styles.card}>
      {order.lines.map((line) => (
        <View key={line.id} style={{ marginBottom: 14 }}>
          <View style={[styles.row, { alignItems: "flex-start" }]}>
            <View style={!line.available && { opacity: 0.4 }}>
              <ItemPicture item={line} size={44} radius={10} />
            </View>
            <View style={styles.fill}>
              <Text style={[styles.text, !line.available && styles.struck]}>
                {line.quantity} × {line.name}
              </Text>
              <Text style={styles.muted}>
                {line.available
                  ? `${formatNaira(line.unitPrice)} ${line.unit}`
                  : "Not available, not charged"}
              </Text>
            </View>
            <Text style={[styles.money, { lineHeight: 23 }, !line.available && styles.struck]}>
              {formatNaira(line.unitPrice * line.quantity)}
            </Text>
          </View>
          {line.substitute && (
            <View style={[styles.row, { marginTop: 8, padding: 10, borderRadius: 12, backgroundColor: colors.attentionSoft }]}>
              <ItemPicture item={line.substitute} size={40} radius={10} tile={false} />
              <View style={styles.fill}>
                <Text style={styles.text}>
                  {line.quantity} × {line.substitute.name}
                </Text>
                <Text style={[styles.muted, { color: colors.attentionText }]}>
                  {DECISION_TEXT[line.substitute.decision]}
                </Text>
              </View>
              <Text style={styles.money}>
                {line.substitute.decision === "accepted"
                  ? formatNaira(getLineTotal(line))
                  : `(${formatNaira(line.substitute.unitPrice * line.quantity)})`}
              </Text>
            </View>
          )}
        </View>
      ))}
      <View style={[styles.divider, { marginTop: 0 }]} />
      {total !== original && (
        <View style={styles.row}>
          <Text style={styles.muted}>Total when ordered</Text>
          <Text style={[styles.money, styles.struck]}>{formatNaira(original)}</Text>
        </View>
      )}
      <View style={styles.row}>
        <Text style={[styles.strong, { fontSize: 18 }]}>Total</Text>
        <Text style={[styles.money, { fontSize: 20 }]}>{formatNaira(total)}</Text>
      </View>
    </View>
  );
}
