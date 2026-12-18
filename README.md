# À table ! — carnet de recettes

Application web de gestion de recettes de cuisine, réalisée pour le test technique de DeyaSPACE (stage développeur React). Elle est construite avec React, Vite et Supabase.

## Fonctionnalités

- Liste des recettes avec leur photo, leur catégorie, leur durée et leur nombre de portions.
- Recherche par titre, sans tenir compte des accents ni des majuscules.
- Filtre par catégorie, avec le nombre de recettes de chaque catégorie.
- Fiche détaillée : grande photo, ingrédients à cocher et étapes numérotées.
- Adaptation des quantités au nombre de portions (bonus).
- Ajout d'une recette avec vérification des champs et photo facultative (lien `https://`). Sans photo, une couverture est générée avec l'initiale du titre. La liste se met à jour dès l'enregistrement.
- Interface responsive en thème sombre : cartes compactes sur téléphone, fenêtre en panneau qui monte depuis le bas de l'écran.
- Accessibilité : utilisable au clavier, focus géré dans la fenêtre, erreurs reliées à leur champ.

## Technologies

React 18, Vite 6, Supabase (PostgreSQL avec Row Level Security) et CSS sans framework. Les polices Fraunces et Figtree sont installées avec Fontsource et servies par le projet lui-même.

## Lancer le projet

Prérequis : Node.js 20 ou plus récent.

```bash
npm ci
npm run dev
```

Sans configuration, l'application démarre en **démo locale** : elle lit `src/recettes.json` et garde les ajouts dans le navigateur (localStorage).

`npm run build` produit la version de production dans `dist/`.

## Connecter Supabase

1. Dans **SQL Editor**, 
2. Récupérer deux valeurs :
   - l'URL du projet, dans **Integrations → Data API**, sans le `/rest/v1/` final ;
   - la clé **publishable**, dans **Project Settings → API Keys** (`sb_publishable_…`, ou l'ancienne clé `anon`).
 Copier `.env.example` en `.env`, puis le remplir :

   ```
   VITE_SUPABASE_URL=https://votre-projet.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. Relancer `npm run dev`, puis recharger la page. L'en-tête affiche alors « Carnet partagé ».

## Sécurité

- Le fichier `.env` est ignoré par Git. Le navigateur n'utilise que la clé publishable, prévue pour être publique. La clé secrète et la clé `service_role` ne doivent jamais apparaître dans le projet.
- La Row Level Security est activée : tout le monde peut lire et ajouter des recettes, personne ne peut les modifier ni les supprimer.
- Les règles de validation existent à deux endroits. Le formulaire guide l'utilisateur, et les contraintes `CHECK` de la base protègent les données, car l'API peut être appelée sans passer par le formulaire.
- La photo n'accepte qu'un lien `https://` de 500 caractères au maximum. Cela écarte les liens `javascript:` et les images non chiffrées.

## Structure du projet

```
index.html                    page HTML de départ
public/favicon.svg            icône de l'onglet
supabase.sql                  table, règles de sécurité et import des recettes
src/
  main.jsx                    point d'entrée : polices, styles, affichage de <App />
  App.jsx                     état principal : chargement, recherche, filtre, fenêtre ouverte
  data.js                     accès aux données, Supabase ou démo locale : lire() et ajouter()
  utils.js                    fonctions utilitaires : accents, pluriels, durées, quantités
  recettes.json               les cinq recettes fournies
  style.css                   tout le style, organisé en sections numérotées
  components/
    CarteRecette.jsx          carte affichée dans la grille
    FicheRecette.jsx          détail d'une recette et choix des portions
    FormulaireRecette.jsx     formulaire d'ajout et vérification des champs
    Fenetre.jsx               fenêtre modale basée sur <dialog>
    Photo.jsx                 photo d'une recette, avec couverture de remplacement
    Icones.jsx                petites icônes SVG
```

## Choix techniques

- **Deux sources de données, une seule interface.** `data.js` expose `lire()` et `ajouter()`. Le reste de l'application ne sait pas si les données viennent de Supabase ou du navigateur. Si la configuration Supabase est incomplète, une erreur s'affiche au lieu d'une bascule silencieuse vers la démo.
- **Un ajout fiable.** React attend la recette renvoyée par la base avant de l'afficher. Elle arrive donc avec son véritable identifiant, et rien n'apparaît si l'enregistrement échoue.
- **Une fenêtre native `<dialog>`.** Le navigateur gère le fond sombre, la touche Échap et le maintien du focus, ce qui évite d'écrire ce code soi-même.
- **Pas de bibliothèque d'interface.** Un seul fichier CSS, avec des variables pour les couleurs.
- **Un champ `image` facultatif.** Les sept champs d'origine des recettes sont inchangés. J'ai seulement ajouté une colonne `image` facultative, dans `recettes.json` et dans la table.
- **Des photos servies par Unsplash.** Le projet ne contient aucun fichier image : les liens pointent vers le CDN d'Unsplash, qui livre une version redimensionnée et compressée. Si une image ne se charge pas, le composant `Photo` affiche la couverture de remplacement.

## Limites

 Pas de comptes utilisateurs
 Pas de modification ni de suppression de recettes
 Pas de temps réel ça veut dire qu'il faut actualiser la page pour voir les ajouts des autres
 La photo se donne par un lien, il n'y a pas d'envoi de fichier "cela demanderait Supabase Storage".

## Vérifications effectuées

- `npm run build` passe sans erreur et `npm audit` ne signale aucune vulnérabilité.
- En mode démo, sous Chromium, sur ordinateur et sur mobile, j’ai testé ce parcours :
  - recherche « crep » ;
  - filtre « Entrées » ;
  - fiche Crêpes et passage de 4 à 6 portions ;
  - titre vide refusé, lien de photo en http:// refusé ;
  - ajout d’une recette sans photo, puis affichage de sa fiche avec la couverture de remplacement.
- Avec le vrai projet Supabase :
  - le site affiche « Carnet partagé » et charge les 5 recettes importées, avec leurs photos ;
  - une recette ajoutée avec le formulaire est enregistrée dans la table et apparaît aussitôt dans la liste ;
  - en appelant l’API directement avec la clé publishable, la modification et la suppression sont refusées (erreur `42501`, « permission denied ») ;
  - une recette invalide envoyée directement à l’API est rejetée par les contraintes `CHECK` (erreur `23514`).

## Utilisation de l'IA

DeyaSPACE autorise l'intelligence artificielle à condition d'être transparent sur son usage.

- La version du projet toute la partie visuel (base React, styles et Script SQL ) a été générée avec Claud code pour :
  - corriger les défauts relevés : focus de la fenêtre, structure HTML, emoji lié à l'identifiant ;
  - découper le code en composants ;
  - refaire le design en thème sombre, avec des photos, et ajouter l'adaptation des portions ;
  - renforcer le script SQL et rédiger ce README ;
