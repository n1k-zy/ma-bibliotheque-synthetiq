// Lancer : node --test
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import vm from "node:vm";

test("des images déposées dans mangas/ deviennent lisibles dans l'app", async () => {
  const dossier = mkdtempSync(join(tmpdir(), "mangas-"));
  const ajouter = (chemin, nom) => { mkdirSync(join(dossier, chemin), { recursive: true }); writeFileSync(join(dossier, chemin, nom), "x"); };
  const lancer = () => { execFileSync("node", [new URL("liste.mjs", import.meta.url).pathname], { cwd: dossier }); return JSON.parse(readFileSync(join(dossier, "bibliotheque.json"), "utf8")); };
  ajouter("mangas/L'Épée #1/Chapitre 10", "1.jpg");
  for (const page of ["10.jpg", "2.JPG", "notes.txt"]) ajouter("mangas/L'Épée #1/Chapitre 2", page);
  ajouter("mangas/Vide/Chapitre 1", "notes.txt");
  const premiere = lancer();
  assert.deepEqual(lancer(), premiere, "les dates et identifiants doivent rester stables");

  const context = vm.createContext({ fetchv2: async () => ({ status: 200, json: async () => structuredClone(premiere) }) });
  vm.runInContext(readFileSync(new URL("modules/mes-mangas/index.js", import.meta.url), "utf8"), context);
  const app = context.SynthetiqModule;
  const { items } = await app.searchResults("epee");
  assert.equal(items.length, 1);
  assert.equal((await app.discoveryHome()).sections[1].items.length, 1, "un manga sans page n'est pas listé");
  const chapitres = await app.extractChapters(items[0].id);
  assert.equal(chapitres.map(({ number }) => number).join(), "2,10");
  const pages = await app.extractImages(chapitres[0].id);
  assert.equal(pages.map(({ url }) => url.split("/").pop()).join(), "2.JPG,10.jpg");
  assert.match(pages[0].url, /L'%C3%89p%C3%A9e%20%231\/Chapitre%202/);
  await assert.rejects(app.extractDetails("inconnu"), /inconnu/);
});
