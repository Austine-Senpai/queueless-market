import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Button from "../../components/Button";
import CheckBox from "../../components/CheckBox";
import ConfirmButton from "../../components/ConfirmButton";
import EmptyState from "../../components/EmptyState";
import Field from "../../components/Field";
import Notice from "../../components/Notice";
import Screen from "../../components/Screen";
import { useMarket } from "../../context/MarketContext";
import { COOKED_HOLD_MINUTES, READY_HOLD_MINUTES } from "../../logic/orderRules";
import { hasErrors, parsePrice, validateItem } from "../../logic/validation";

// Used for both adding (/item/new) and editing (/item/<id>).
export default function EditItem() {
  const { itemId } = useLocalSearchParams();
  const router = useRouter();
  const { items, ownStall, saveItem, removeItem } = useMarket();

  const isNew = itemId === "new";
  const mine = items.filter((item) => item.stallId === ownStall?.id);
  const item = mine.find((entry) => entry.id === itemId);

  const [form, setForm] = useState({
    name: item?.name ?? "",
    unit: item?.unit ?? "",
    price: item ? String(item.price) : "",
    isCooked: item?.isCooked ?? false,
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  if (!ownStall || (!isNew && !item)) {
    return (
      <Screen>
        <EmptyState title="Item not found" text="It may have been removed from your stall." />
      </Screen>
    );
  }

  async function submit() {
    const found = validateItem(form, mine.filter((entry) => entry.id !== itemId));
    setErrors(found);
    if (hasErrors(found)) return;
    const result = await saveItem(isNew ? null : itemId, {
      name: form.name.trim(),
      unit: form.unit.trim(),
      price: parsePrice(form.price),
      isCooked: form.isCooked,
    });
    if (result.ok) router.back();
    else setMessage(result.error);
  }

  async function remove() {
    const result = await removeItem(itemId);
    if (result.ok) router.back();
    else setMessage(result.error);
  }

  return (
    <Screen>
      <Field label="Item name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} error={errors.name} maxLength={40} />
      <Field label="How it is sold" value={form.unit} onChangeText={(unit) => setForm({ ...form, unit })} error={errors.unit} placeholder="e.g. per kg" maxLength={30} />
      <Field label="Price in naira" value={form.price} onChangeText={(price) => setForm({ ...form, price })} error={errors.price} keyboardType="number-pad" maxLength={10} />
      <View style={{ height: 10 }} />
      <CheckBox
        label="This is cooked food"
        detail={`A ready order is held for ${COOKED_HOLD_MINUTES} minutes after the collection time, not ${READY_HOLD_MINUTES}.`}
        checked={form.isCooked}
        onChange={(isCooked) => setForm({ ...form, isCooked })}
      />
      <Notice kind="error" text={message} />
      <Button title={isNew ? "Add item" : "Save item"} onPress={submit} />
      {!isNew && (
        <ConfirmButton
          title="Remove item"
          question={`Remove ${item.name}? Orders that already include it are not affected.`}
          confirmTitle="Yes, remove it"
          onConfirm={remove}
        />
      )}
    </Screen>
  );
}
