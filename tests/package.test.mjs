import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

function zipNames(zipPath) {
  const listing = execFileSync("python3", ["-c", "import zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); print('\\n'.join(z.namelist()))", zipPath], { encoding: "utf8" });
  return new Set(listing.split("\n").filter(Boolean));
}

test("package builds the Ember zip and published manifest", () => {
  execFileSync(process.execPath, ["tools/package.mjs"], { cwd: new URL("..", import.meta.url), stdio: "pipe" });
  const zipPath = new URL("../dist/command-dock-ember.zip", import.meta.url);
  assert.equal(existsSync(zipPath), true);
  const names = zipNames(zipPath.pathname);
  const manifest = JSON.parse(readFileSync(new URL("../module.json", import.meta.url), "utf8"));
  const required = [
    "module.json",
    ...manifest.esmodules,
    ...manifest.styles,
    ...manifest.languages.map((entry) => entry.path),
    "LICENSE",
    "scripts/crucible/catalog.mjs"
  ];
  for (const path of required) assert.equal(names.has(path), true, `zip missing ${path}`);
  assert.equal(existsSync(new URL("../dist/command-dock-ember.json", import.meta.url)), true);
});
