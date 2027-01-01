import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { themeId } from "../scripts/settings.mjs";

test("Ember theme defaults to Ember and can switch to Neutral", () => {
  globalThis.game = { settings: { get: () => undefined } };
  assert.equal(themeId(), "ember");
  globalThis.game = { settings: { get: (_module, key) => (key === "theme" ? "neutral" : undefined) } };
  assert.equal(themeId(), "neutral");
  const source = readFileSync(new URL("../scripts/settings.mjs", import.meta.url), "utf8");
  assert.match(source, /default: "ember"/);
  assert.match(source, /neutral: "EMBER.Setting.Theme.Neutral"/);
});
