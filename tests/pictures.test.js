import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createSampleData } from "../src/data/sampleData.js";
import { getPictureName } from "../src/logic/pictures.js";

test("a picture is found from a word in the name, ignoring capitals", () => {
  assert.equal(getPictureName({ name: "Fresh TOMATOES" }), "tomato");
  assert.equal(getPictureName({ name: "Sweet potato" }), "sweet-potato");
  assert.equal(getPictureName({ name: "Pounded yam", isCooked: true }), "pounded-yam");
});

test("cooked food never shows a raw picture, and unknown items get a general one", () => {
  assert.equal(getPictureName({ name: "Yam porridge", isCooked: true }), "any-cooked");
  assert.equal(getPictureName({ name: "Mango" }), "any-fresh");
});

test("every sample item has its own picture, and the file exists", () => {
  for (const item of createSampleData(0).items) {
    const name = getPictureName(item);
    assert.ok(!name.startsWith("any-"), `${item.name} has no picture`);
    assert.ok(existsSync(new URL(`../assets/food/${name}.png`, import.meta.url)), name);
  }
});
