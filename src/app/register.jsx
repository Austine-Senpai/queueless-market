import { useState } from "react";
import Button from "../components/Button";
import Choice from "../components/Choice";
import Field from "../components/Field";
import Notice from "../components/Notice";
import Screen from "../components/Screen";
import { useMarket } from "../context/MarketContext";
import { hasErrors, validateSignUp } from "../logic/validation";

export default function Register() {
  const { register } = useMarket();
  const [form, setForm] = useState({ name: "", phone: "", pin: "", role: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  function setField(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function submit() {
    const found = validateSignUp(form);
    setErrors(found);
    if (hasErrors(found)) return;
    const result = await register(form);
    if (!result.ok) setMessage(result.error);
  }

  return (
    <Screen>
      <Choice
        label="What do you want to do?"
        options={[
          { value: "customer", label: "Order from stalls" },
          { value: "vendor", label: "Sell from my stall" },
        ]}
        value={form.role}
        onChange={(value) => setField("role", value)}
        error={errors.role}
      />
      <Field label="Your name" value={form.name} onChangeText={(text) => setField("name", text)} error={errors.name} maxLength={50} />
      <Field label="Phone number" value={form.phone} onChangeText={(text) => setField("phone", text)} error={errors.phone} keyboardType="phone-pad" maxLength={11} />
      <Field label="Choose a 4-digit PIN" value={form.pin} onChangeText={(text) => setField("pin", text)} error={errors.pin} keyboardType="number-pad" maxLength={4} secureTextEntry />
      <Notice kind="error" text={message} />
      <Button title="Create account" onPress={submit} />
    </Screen>
  );
}
