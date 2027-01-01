import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");
const id = "command-dock-ember";

function zipStage(stage, zipPath) {
  const packed = spawnSync("python3", ["-c", `
import os, zipfile
stage = ${JSON.stringify(stage)}
zip_path = ${JSON.stringify(zipPath)}
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    for folder, _, files in os.walk(stage):
        for name in files:
            full = os.path.join(folder, name)
            rel = os.path.relpath(full, stage)
            zf.write(full, rel)
`], { encoding: "utf8" });
  if (packed.status !== 0) {
    console.error(packed.stderr);
    process.exit(packed.status ?? 1);
  }
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const stage = join(dist, id);
mkdirSync(stage, { recursive: true });
for (const name of ["module.json", "LICENSE", "THIRD_PARTY_NOTICES.md", "README.md", "scripts", "styles", "templates", "lang"]) {
  const from = join(root, name);
  if (!existsSync(from)) {
    if (name === "README.md" || name === "THIRD_PARTY_NOTICES.md" || name === "templates") continue;
    throw new Error(`Missing package path: ${name}`);
  }
  cpSync(from, join(stage, name), { recursive: true });
}
zipStage(stage, join(dist, `${id}.zip`));
cpSync(join(root, "module.json"), join(dist, `${id}.json`));
console.log(`packed ${id}.zip`);
