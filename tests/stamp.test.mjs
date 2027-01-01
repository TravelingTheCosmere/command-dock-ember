import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { stampManifest, versionFromTag } from "../tools/stamp.mjs";

const manifestUrl = new URL("../module.json", import.meta.url);

test("versionFromTag strips a leading v and rejects empty values", () => {
  assert.equal(versionFromTag("v0.1.1"), "0.1.1");
  assert.equal(versionFromTag("0.1.1"), "0.1.1");
  assert.throws(() => versionFromTag(""));
  assert.throws(() => versionFromTag("v"));
});

test("stamp publishes the Ember manifest from command-dock-ember", () => {
  const original = readFileSync(manifestUrl, "utf8");
  const dir = mkdtempSync(join(tmpdir(), "ember-stamp-"));
  const manifestPath = join(dir, "module.json");
  writeFileSync(manifestPath, original);
  assert.equal(stampManifest(manifestPath, "v0.4.1"), "0.4.1");
  const stamped = JSON.parse(readFileSync(manifestPath, "utf8"));
  assert.equal(stamped.manifest, "https://github.com/TravelingTheCosmere/command-dock-ember/releases/latest/download/command-dock-ember.json");
  assert.equal(stamped.download, "https://github.com/TravelingTheCosmere/command-dock-ember/releases/download/v0.4.1/command-dock-ember.zip");

  try {
    execFileSync(process.execPath, ["tools/stamp.mjs", "v0.4.1"], {
      cwd: new URL("..", import.meta.url),
      stdio: "pipe"
    });
    execFileSync(process.execPath, ["tools/package.mjs"], {
      cwd: new URL("..", import.meta.url),
      stdio: "pipe"
    });
    const zipManifest = execFileSync(
      "python3",
      ["-c", "import zipfile,sys; print(zipfile.ZipFile(sys.argv[1]).read('module.json').decode())", new URL("../dist/command-dock-ember.zip", import.meta.url).pathname],
      { encoding: "utf8" }
    );
    assert.equal(JSON.parse(zipManifest).version, "0.4.1");
  } finally {
    writeFileSync(manifestUrl, original);
  }
});
