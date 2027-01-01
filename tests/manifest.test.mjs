import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const ember = JSON.parse(readFileSync(new URL("../module.json", import.meta.url), "utf8"));
const lang = JSON.parse(readFileSync(new URL("../lang/en.json", import.meta.url), "utf8"));

test("Ember manifest publishes from the command-dock-ember repository", () => {
  assert.equal(ember.id, "command-dock-ember");
  assert.equal(ember.title, "Command Dock: Ember");
  assert.equal(ember.version, "0.7.2");
  assert.equal(ember.compatibility.minimum, "14.371");
  assert.equal(ember.compatibility.verified, "14");
  assert.equal(ember.authors.length, 1);
  assert.equal(ember.authors[0].name, "Greywolf Games");
  assert.equal(ember.authors[0].url, "https://greywolfgames.net");
  assert.equal(ember.url, "https://github.com/TravelingTheCosmere/command-dock-ember");
  assert.equal(ember.manifest, "https://github.com/TravelingTheCosmere/command-dock-ember/releases/latest/download/command-dock-ember.json");
  assert.equal(ember.download, "https://github.com/TravelingTheCosmere/command-dock-ember/releases/download/v0.7.2/command-dock-ember.zip");
  const required = ember.relationships.requires[0];
  assert.equal(required.id, "command-dock");
  assert.equal(required.manifest, "https://github.com/TravelingTheCosmere/ember-crucible-toolkit/releases/latest/download/command-dock.json");
  assert.equal(required.compatibility.minimum, "0.7.0");
  assert.equal(ember.relationships.systems[0].id, "crucible");
  assert.equal(ember.relationships.systems[0].compatibility.minimum, "0.12.0");
});

test("lang covers the importer", () => {
  assert.equal(typeof lang.ECT.Importer.Title, "string");
});

test("player-facing files stay generic", () => {
  for (const file of ["../README.md", "../templates/importer/dialog.hbs"]) {
    const text = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.equal(/Vesper|Kaelen/.test(text), false, `${file} contains a personal character name`);
  }
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.equal(readme.includes("Command Dock: Crucible"), false);
  assert.equal(readme.includes("https://github.com/TravelingTheCosmere/command-dock-ember/releases/latest/download/command-dock-ember.json"), true);
  assert.equal(readme.includes("https://github.com/TravelingTheCosmere/ember-crucible-toolkit/releases/latest/download/command-dock-ember.json"), true);
});
