# Mes mangas, pour Synthetiq Books

Dépose tes images dans `mangas/`, l'extension se met à jour toute seule en quelques minutes.

```
mangas/
  Nom du manga/
    couverture.jpg      (facultatif)
    resume.txt          (facultatif)
    Chapitre 1/
      01.jpg
      02.jpg
```

Images acceptées : JPG, PNG, WEBP, GIF.

## Ajouter un chapitre depuis un téléphone

1. Sur github.com, ouvre ce dépôt, puis **Add file → Create new file**.
2. Comme nom, écris `mangas/Nom du manga/Chapitre 1/notes.txt`, puis valide avec **Commit changes**. Le dossier est créé.
3. Ouvre ce dossier, puis **Add file → Upload files**, choisis tes images et valide.

Ce dépôt est public : n'y mets que tes créations, des œuvres libres de droits ou des œuvres dont l'auteur autorise la diffusion.

Après un changement dans `modules/`, augmente la version dans le manifeste, puis lance `node build.mjs` et `node --test`.
