# VitalFit — prototype d'intégration NutriLens

Ce prototype est isolé sur la branche `ia/nutrilens-prototype`. Il ne modifie pas l'application de production sur `main`.

## Objectif et règles

- Toute l'analyse d'image et tous les calculs nutritionnels doivent rester locaux dans le navigateur.
- Aucune photo ne doit être envoyée à un service externe.
- Aucun service payant ni API à abonnement n'est requis.
- Les aliments reconnus, les quantités et les valeurs nutritionnelles restent modifiables avant validation.
- Les grammes affichés sont des portions types issues des priors de la base, pas une pesée réelle de la photo. Une estimation géométrique fiable demanderait un modèle de segmentation, une échelle physique et des hypothèses de hauteur/densité.
- Pas de sélection tactile d'un aliment dans la photo : la recherche d'accompagnements est automatique et limitée aux associations configurées.

## Architecture actuelle du prototype

1. La page `index.html` permet de choisir une photo, la prévisualiser et lancer l'analyse.
2. `src/main.js` gère l'interface, les résultats éditables et les calculs nutritionnels.
3. `src/food-worker.js` décode la photo, applique l'orientation, la réduit à 1 280 px maximum, charge les modèles locaux et exécute la reconnaissance dans un worker.
4. `src/model-loader.js` charge les fichiers locaux Swin Food-101, MobileCLIP-S2, le vocabulaire, les embeddings et la base nutritionnelle.
5. `src/model-inference.js` prépare séparément les entrées Swin et MobileCLIP, exécute les deux sessions ONNX, fusionne les scores et renvoie des hypothèses classées.
6. `src/companions.js` teste automatiquement les accompagnements configurés en quadrants puis dans les huit tuiles extérieures. Il ne prétend pas détecter arbitrairement tous les ingrédients d'une assiette.
7. `src/nutrition-db.js` associe les identifiants reconnus aux fiches FNDDS locales et refuse les fiches dépourvues d'un des cinq nutriments requis.
8. `src/nutrition.js` calcule les totaux à partir des valeurs pour 100 g et des grammes modifiables.

## Ressources locales requises

Le chargeur attend sept ressources statiques sous `public/` :

- `models/swin-food101/config.json`
- `models/swin-food101/onnx/model_int8.onnx`
- `models/mobileclip-s2/onnx/vision_model_fp16.onnx`
- `data/vocabulary.json`
- `data/label-embeddings.json`
- `data/label-embeddings.bin`
- `data/nutrition-db.json`

Les poids ONNX et les données générées ne sont pas inclus dans le dépôt. `npm run assets:fetch` télécharge les trois premiers fichiers (configuration Swin, poids Swin int8 et poids MobileCLIP vision fp16) depuis les dépôts Hugging Face publics. `npm run assets:fetch:prep` récupère séparément les sources de préparation : vocabulaire et table des nutriments amont, archive USDA FNDDS, encodeur texte MobileCLIP et tokenizer. Ces ressources sont destinées à la génération locale des données ; elles ne sont pas chargées dans le navigateur. Le téléchargement est repris si un fichier existe déjà et les fichiers incomplets sont supprimés. Ces commandes téléchargent les entrées de préparation. Décompresser ensuite `tools/data/fndds.zip` dans `tools/data/fndds/` (le dossier extrait doit commencer par `FoodData`). La commande `npm run data:build` génère `public/data/nutrition-db.json`, `public/data/vocabulary.json` et `tools/data/mapping-report.txt` à partir des seules données USDA. Le script adapté ne lit et n'applique aucun overlay de vérification payant. Il conserve les contrôles de cohérence nutritionnelle et les références de contrôle amont. Le contrôle `assets:check` restera incomplet tant que les embeddings n'auront pas été générés. Le modèle CLIP vision fp16 est conservé conformément au choix amont ; le remplacer par une version quantifiée nécessiterait de refaire les mesures de similarité. La licence du code amont et celle de chaque poids doivent être vérifiées séparément avant redistribution.

La base nutritionnelle dérivée de USDA FNDDS doit contenir les cinq champs nécessaires aux calculs : kcal, protéines, glucides, lipides et fibres. Le contrôle de couverture distingue les aliments du vocabulaire qui n'ont pas de fiche nutritionnelle exploitable.

## Installation et commandes

Depuis ce dossier :

```sh
npm install
npm run assets:fetch
npm run assets:fetch:prep
# Décompresser tools/data/fndds.zip dans tools/data/fndds/
npm run data:build
npm run data:embeddings
npm run assets:check
npm test
npm run build
npm run dev
```

`npm run assets:fetch` requiert une connexion internet lors du téléchargement initial. Les modèles sont ensuite servis localement par l'application ; les photos ne sont jamais téléversées. La génération des embeddings nécessite l'encodeur texte et le tokenizer téléchargés par assets:fetch:prep ; elle s'exécute localement avec onnxruntime-node et @huggingface/transformers. Les commandes de test et de build doivent encore être exécutées dans un environnement Node avec les dépendances installées ; le build, les tests en conditions réelles, les temps de calcul et la compatibilité Safari/iPhone restent à vérifier.

## Limites connues

- Le parcours principal reconnaît une catégorie/plat dominant, pas chaque ingrédient visible.
- Les accompagnements sont recherchés uniquement pour les plats ayant une liste d'associations configurée.
- Les portions proposées sont des valeurs typiques, non une mesure de la masse photographiée.
- Le scan automatique des quadrants et des tuiles peut produire des faux positifs ; les résultats doivent être vérifiés.
- La compatibilité des workers, d'OffscreenCanvas et de WebAssembly doit être testée sur les appareils cibles.
- GitHub Pages ne permet pas de configurer librement les en-têtes COOP/COEP ; le prototype doit fonctionner avec un seul thread WASM dans ce contexte.

## Sécurité et séparation de production

La photo est traitée par `createImageBitmap`, `OffscreenCanvas` et les sessions ONNX locales. Les ressources de modèles sont chargées depuis la même origine. Aucun code d'envoi d'image vers une API d'analyse externe n'est prévu. Ne pas fusionner cette branche dans `main` et ne pas remplacer l'IA de production avant validation explicite.
