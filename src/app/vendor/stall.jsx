import { useState } from "react";
import { Text, View } from "react-native";
import Button from "../../components/Button";
import Field from "../../components/Field";
import Notice from "../../components/Notice";
import Screen from "../../components/Screen";
import StallCard from "../../components/StallCard";
import { styles } from "../../constants/styles";
import { useMarket } from "../../context/MarketContext";
import { hasErrors, validateStall } from "../../logic/validation";

export default function MyStall() {
  const { ownStall, items, saveStall, setStallOpen } = useMarket();
  const [form, setForm] = useState({
    name: ownStall?.name ?? "",
    description: ownStall?.description ?? "",
    location: ownStall?.location ?? "",
    hours: ownStall?.hours ?? "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  const available = items.filter((item) => item.stallId === ownStall?.id && item.available);

  function setField(field, value) {
    setForm({ ...form, [field]: value });
    setMessage(null);
  }

  function show(result, successText) {
    setMessage(
      result.ok ? { kind: "success", text: successText } : { kind: "error", text: result.error }
    );
  }

  async function submit() {
    const found = validateStall(form);
    setErrors(found);
    if (hasErrors(found)) return;
    show(
      await saveStall(form),
      ownStall ? "Stall saved." : "Stall created. Add items next, then open it for orders."
    );
  }

  async function toggleOpen() {
    const opening = !ownStall.isOpen;
    show(
      await setStallOpen(opening),
      opening ? "You are open for orders." : "Closed. Orders you already have stay active."
    );
  }

  return (
    <Screen>
      {ownStall && (
        <View style={styles.card}>
          <Text style={styles.strong}>
            {ownStall.isOpen ? "Open for orders" : "Closed: customers cannot order"}
          </Text>
          <Button
            title={ownStall.isOpen ? "Close my stall" : "Open my stall"}
            kind={ownStall.isOpen ? "secondary" : "primary"}
            onPress={toggleOpen}
          />
        </View>
      )}
      {message && <Notice {...message} />}
      {ownStall && available.length > 0 && (
        <>
          <Text style={[styles.subheading, { marginTop: 8 }]}>What customers see</Text>
          <StallCard stall={ownStall} available={available} />
        </>
      )}
      <Field label="Stall name" value={form.name} onChangeText={(text) => setField("name", text)} error={errors.name} maxLength={40} />
      <Field label="What you sell (optional)" value={form.description} onChangeText={(text) => setField("description", text)} maxLength={80} />
      <Field label="Where to find you" value={form.location} onChangeText={(text) => setField("location", text)} error={errors.location} placeholder="e.g. Line B, Stall 14" maxLength={60} />
      <Field label="Usual hours" value={form.hours} onChangeText={(text) => setField("hours", text)} error={errors.hours} placeholder="e.g. 8 am to 6 pm" maxLength={40} />
      <Button title={ownStall ? "Save stall" : "Create stall"} onPress={submit} />
    </Screen>
  );
}
