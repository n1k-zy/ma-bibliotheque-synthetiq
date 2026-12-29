// Recalcule les empreintes sha256 du manifeste et de l'index. Lancer : node build.mjs
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const save = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
const file = (path) => ({ path, sha256: createHash("sha256").update(readFileSync(path)).digest("hex") });

const dossier = "modules/mes-mangas";
const manifest = { ...json(`${dossier}/manifest.json`), entry: file(`${dossier}/index.js`), icon: file(`${dossier}/icon.png`) };
save(`${dossier}/manifest.json`, manifest);
const { id, familyID, name, version, language, contentType, contentRating, releaseTrack, status, icon } = manifest;
save("index.json", {
  ...json("index.json"),
  generatedAt: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
  modules: [{ id, familyID, name, version, language, contentType, contentRating, releaseTrack, status, manifest: file(`${dossier}/manifest.json`), icon }],
});
