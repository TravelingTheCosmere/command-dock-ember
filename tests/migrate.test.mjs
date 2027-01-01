import assert from "node:assert/strict";
import { test } from "node:test";
import { migrateImporterSetting } from "../scripts/migrate.mjs";

test("ember migration copies the legacy importer setting", async () => {
  const settings = new Map([["command-dock-ember.migratedFromToolkit", false]]);
  globalThis.game = {
    user: { isGM: true },
    settings: {
      storage: {
        get: () => [{ key: "ember-crucible-toolkit.importerEnabled", value: "false" }]
      },
      get(moduleId, key) { return settings.get(`${moduleId}.${key}`); },
      async set(moduleId, key, value) { settings.set(`${moduleId}.${key}`, value); }
    }
  };
  const result = await migrateImporterSetting();
  assert.equal(result.migrated, true);
  assert.equal(settings.get("command-dock-ember.importerEnabled"), false);
});
