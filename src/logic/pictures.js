// Chooses a drawing for an item from the words in its name, so vendors get a
// picture without uploading a photo. The first match wins.
const COOKED_WORDS = [
  ["pounded yam", "pounded-yam"],
  ["moi moi", "moi-moi"],
  ["fried rice", "fried-rice"],
  ["jollof", "jollof"],
  ["egusi", "egusi"],
];

const FRESH_WORDS = [
  ["sweet potato", "sweet-potato"], // must come before any shorter match
  ["garden egg", "garden-egg"],
  ["tomato", "tomato"],
  ["pepper", "pepper"],
  ["onion", "onion"],
  ["plantain", "plantain"],
  ["ugu", "ugu"],
  ["spinach", "spinach"],
  ["yam", "yam"],
  ["rice", "rice"],
  ["bean", "beans"],
  ["garri", "garri"],
];

// Cooked food never gets a raw picture: "Yam porridge" is not a yam tuber.
export function getPictureName({ name, isCooked }) {
  const words = isCooked ? COOKED_WORDS : FRESH_WORDS;
  const match = words.find(([word]) => name.toLowerCase().includes(word));
  if (match) return match[1];
  return isCooked ? "any-cooked" : "any-fresh";
}
