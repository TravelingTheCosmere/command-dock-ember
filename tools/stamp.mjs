import { readFileSync, writeFileSync } from "node:fs";

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:[-+][0-9A-Za-z.-]+)?$/;
const MANIFEST = new URL("../module.json", import.meta.url);

// Foundry lists this add-on from the Command Dock release URL. Keep that
// published manifest and download host so existing installs keep working.
const PUBLISH_REPO = "https://github.com/TravelingTheCosmere/ember-crucible-toolkit";

export function versionFromTag(tag) {
  const raw = String(tag ?? "").trim();
  const version = raw.startsWith("v") ? raw.slice(1) : raw;
  if (!SEMVER.test(version)) {
    throw new Error(`Tag "${raw}" is not a valid semver version`);
  }
  return version;
}

export function stampManifest(manifestPath, tag) {
  const version = versionFromTag(tag);
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const base = PUBLISH_REPO + "/releases/download";
  manifest.version = version;
  manifest.manifest = `${PUBLISH_REPO}/releases/latest/download/${manifest.id}.json`;
  manifest.download = `${base}/v${version}/${manifest.id}.zip`;
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  return version;
}

if (process.argv[1]?.endsWith("stamp.mjs")) {
  const tag = process.argv[2] || process.env.VERSION || process.env.TAG_NAME;
  const manifestPath = process.argv[3] || MANIFEST.pathname;
  const version = stampManifest(manifestPath, tag);
  console.log(`stamped ${manifestPath} -> ${version}`);
}
