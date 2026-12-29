// Fabrique bibliotheque.json à partir du dossier mangas/. Lancé par GitHub à chaque ajout.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const BASE = "https://raw.githubusercontent.com/n1k-zy/ma-bibliotheque-synthetiq/HEAD/";
const IMAGE = /\.(jpe?g|png|webp|gif)$/i;
const tri = (a, b) => a.localeCompare(b, "fr", { numeric: true }); // 2 avant 10
const lire = (chemin) => readdirSync(chemin, { withFileTypes: true });
const dossiers = (chemin) => lire(chemin).filter((e) => e.isDirectory()).map((e) => e.name).sort(tri);
const images = (chemin) => lire(chemin).filter((e) => e.isFile() && IMAGE.test(e.name)).map((e) => `${chemin}/${e.name}`).sort(tri);
const lien = (chemin) => BASE + chemin.split("/").map(encodeURIComponent).join("/");
const empreinte = (chemin) => createHash("sha256").update(chemin).digest("hex").slice(0, 16);

// Un chapitre déjà connu garde sa date d'ajout.
const avant = existsSync("bibliotheque.json") ? JSON.parse(readFileSync("bibliotheque.json", "utf8")).mangas : [];
const dates = new Map(avant.flatMap((m) => m.chapitres.map((c) => [c.id, c.date])));

const mangas = (existsSync("mangas") ? dossiers("mangas") : []).map((titre) => {
  const dossier = `mangas/${titre}`;
  const chapitres = dossiers(dossier).map((nom) => {
    const chemin = `${dossier}/${nom}`;
    const id = empreinte(chemin);
    const [numero] = nom.match(/\d+(?:[.,]\d+)?/) || [];
    return { id, titre: nom, numero: numero && Number(numero.replace(",", ".")), date: dates.get(id) || new Date().toISOString(), pages: images(chemin).map(lien) };
  }).filter(({ pages }) => pages.length);
  if (!chapitres.length) return null;
  const [couverture] = images(dossier).map(lien);
  const resume = existsSync(`${dossier}/resume.txt`) ? readFileSync(`${dossier}/resume.txt`, "utf8").trim() : "";
  return { id: empreinte(dossier), titre, couverture: couverture || chapitres[0].pages[0], resume, chapitres };
}).filter(Boolean);

writeFileSync("bibliotheque.json", `${JSON.stringify({ mangas }, null, 2)}\n`);
console.log(`${mangas.length} manga(s), ${mangas.flatMap((m) => m.chapitres).length} chapitre(s).`);
