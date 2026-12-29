"use strict";

(() => {
  const LISTE = "https://raw.githubusercontent.com/n1k-zy/ma-bibliotheque-synthetiq/HEAD/bibliotheque.json";
  const PAR_PAGE = 24;

  // Relue à chaque fois : un chapitre ajouté apparaît sans mettre à jour le module.
  async function mangas() {
    const reponse = await globalThis.fetchv2(LISTE, { Accept: "application/json" }, "GET", null, {
      followRedirects: true, maxBytesHint: 8 * 1024 * 1024, responseClass: "json",
    });
    if (!reponse || reponse.status !== 200 || reponse.bodyDropped) {
      throw new Error(`Liste introuvable (HTTP ${reponse ? reponse.status : "inconnu"}).`);
    }
    return (await reponse.json()).mangas;
  }

  async function trouver(id) {
    const manga = (await mangas()).find((m) => m.id === id);
    if (!manga) throw new Error(`Manga inconnu : ${id}`);
    return manga;
  }

  const carte = (m) => ({ id: m.id, href: m.couverture, title: m.titre, image: m.couverture });
  const simple = (texte) => String(texte || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  // L'app envoie « __feed:... » pour demander un rayon.
  async function searchResults(recherche, page = 1) {
    const texte = String(recherche || "");
    if (texte.startsWith("__feed:")) return discoveryFeed(texte.slice(7), page);
    return couper((await mangas()).filter((m) => simple(m.titre).includes(simple(texte))), page);
  }

  const couper = (liste, page) => ({ items: liste.slice((page - 1) * PAR_PAGE, page * PAR_PAGE).map(carte), hasMore: page * PAR_PAGE < liste.length });
  const dernier = (m) => m.chapitres.map(({ date }) => date).sort().pop();

  async function discoveryFeed(rayon, page = 1) {
    const liste = await mangas();
    return couper(rayon === "latest" ? liste.sort((a, b) => dernier(b).localeCompare(dernier(a))) : liste, page);
  }

  async function extractDetails(id) {
    const m = await trouver(id);
    return { ...carte(m), cover: m.couverture, description: m.resume, author: "", status: "", genres: [] };
  }

  async function extractChapters(id) {
    return (await trouver(id)).chapitres.map((c) => ({
      id: `${id}/${c.id}`, href: c.pages[0], title: c.titre, number: c.numero, releaseDate: c.date, language: "fr",
    }));
  }

  async function extractImages(idChapitre) {
    const [id, chapitre] = String(idChapitre).split("/");
    const trouve = (await trouver(id)).chapitres.find((c) => c.id === chapitre);
    if (!trouve) throw new Error(`Chapitre inconnu : ${idChapitre}`);
    return trouve.pages.map((url) => ({ url, headers: {} }));
  }

  async function discoveryHome() {
    const [recents, tous] = await Promise.all([discoveryFeed("latest"), discoveryFeed("popular")]);
    return { sections: [
      { id: "latest", title: "Derniers ajouts", items: recents.items },
      { id: "popular", title: "Tous mes mangas", items: tous.items },
    ].filter(({ items }) => items.length) };
  }

  const fonctions = { searchResults, extractDetails, extractChapters, extractImages, discoveryHome, discoveryFeed };
  globalThis.SynthetiqModule = fonctions;
  Object.assign(globalThis, fonctions);
})();
