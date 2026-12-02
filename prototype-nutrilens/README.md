# VitalFit — prototype d'intégration NutriLens

Ce prototype de test est isolé sur `test/nutrilens-manual-first`, créé depuis `ia/nutrilens-prototype`. Il ne modifie pas l'application de production sur `main`.

## Objectif et règles

- Toute l'analyse d'image et tous les calculs nutritionnels doivent rester locaux dans le navigateur.
- Aucune photo ne doit être envoyée à un service externe.
- Aucun service payant ni API à abonnement n'est requis.
- L'IA propose au maximum un plat principal : elle ne doit pas tenter de reconnaître tous les aliments de l'assiette.
- L'utilisateur ajoute lui-même les autres ingrédients depuis la base nutritionnelle locale, puis peut modifier le nom et les grammes ou supprimer une ligne.
- Les calories, protéines, glucides, lipides et fibres sont recalculés localement à chaque modification.
- Les grammes proposés par l'IA sont une portion indicative issue de la base, pas une pesée réelle de la photo.
- Aucune API d'analyse payante, aucune clé API et aucun compte fournisseur ne sont nécessaires.

## Architecture actuelle du prototype

1. La page `index.html` permet de choisir une photo, la prévisualiser et lancer l'analyse.
2. `src/main.js` gère l'interface, les résultats éditables et les calculs nutritionnels.
3. `src/food-worker.js` décode la photo, applique l'orientation, la réduit à 1 280 px maximum, charge les modèles locaux et exécute la reconnaissance dans un worker.
4. `src/model-loader.js` charge les fichiers locaux Swin Food-101, MobileCLIP-S2, le vocabulaire, les embeddings et la base nutritionnelle.
5. `src/model-inference.js` prépare séparément les entrées Swin et MobileCLIP, exécute les deux sessions ONNX, fusionne les scores et renvoie des hypothèses classées.
6. Les accompagnements et ingrédients supplémentaires sont ajoutés manuellement par recherche dans la base nutritionnelle locale. Le module expérimental `src/companions.js` n'est pas utilisé dans le parcours utilisateur.
7. `src/nutrition-db.js` associe les identifiants reconnus aux fiches FNDDS locales et refuse les fiches dépourvues d'un des cinq nutriments requis.
8. `src/nutrition.js` calcule les totaux à partir des valeurs pour 100 g et des grammes modifiables.

## Ressources locales requises

Le chargeur attend sept ressources statiques sous `public/` :

- `models/swin-food101/config.json`
- `models/swin-food101/onnx/model_int8.onnx`
- `models/mobileclip-s2/onnx/vision_model_int8.onnx`
- `data/vocabulary.json`
- `data/label-embeddings.json`
- `data/label-embeddings.bin`
- `data/nutrition-db.json`

Les poids ONNX et les données générées ne sont pas inclus dans le dépôt. `npm run assets:fetch` télécharge la configuration Swin, les poids Swin int8 et les poids MobileCLIP vision int8 depuis les dépôts Hugging Face publics. La variante MobileCLIP int8 est retenue pour limiter la taille du téléchargement (36,7 Mo au lieu de 71,7 Mo pour la variante fp16 publiée) et viser une exécution CPU/WASM plus adaptée aux appareils mobiles ; la compatibilité effective reste à confirmer par un vrai chargement ONNX dans le navigateur. [Fichiers ONNX MobileCLIP-S2](https://huggingface.co/Xenova/mobileclip_s2/tree/main/onnx)

Le prétraitement MobileCLIP suit la configuration publique du modèle : redimensionnement du côté court à 256 px, recadrage central 256 × 256 et conversion RGB en valeurs 0–1 sans normalisation additionnelle. [Configuration de prétraitement MobileCLIP-S2](https://huggingface.co/Xenova/mobileclip_s2/blob/main/preprocessor_config.json)

`npm run assets:fetch:prep` récupère séparément les sources de préparation : vocabulaire et table des nutriments amont, archive USDA FNDDS, encodeur texte MobileCLIP int8 (64,1 Mo au lieu de 254 Mo pour le modèle texte non quantifié), tokenizer et configuration de prétraitement. Ces ressources servent à générer les données locales et ne sont pas chargées dans le navigateur. Décompresser ensuite `tools/data/fndds.zip` dans `tools/data/fndds/` (le dossier extrait doit commencer par `FoodData`). La commande `npm run data:build` génère `public/data/nutrition-db.json`, `public/data/vocabulary.json` et `tools/data/mapping-report.txt` à partir des seules données USDA. Le script ne lit et n'applique aucun overlay de vérification payant. Il conserve les contrôles de cohérence nutritionnelle et les références de contrôle amont.

Le contrôle `assets:check` reste incomplet tant que les embeddings n'ont pas été générés. La licence du code amont et celle de chaque poids doivent être vérifiées séparément avant redistribution.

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

`npm run assets:fetch` requiert une connexion internet lors du téléchargement initial. Les modèles sont ensuite servis localement par l'application ; les photos ne sont jamais téléversées. La génération des embeddings nécessite l'encodeur texte int8, le tokenizer et sa configuration téléchargés par assets:fetch:prep ; elle s'exécute localement avec onnxruntime-node et @huggingface/transformers. Le script utilise la même variante quantifiée que le téléchargement afin de réduire le volume initial de préparation ; la qualité des embeddings devra être comparée sur les photos de test. Le workflow CI télécharge désormais les deux graphes ONNX de vision et exécute une inférence synthétique réelle avec ONNX Runtime Node, en plus des tests unitaires et du build. Il ne génère pas la base nutritionnelle ni les embeddings texte : ces étapes restent à effectuer localement avec les commandes ci-dessus. La précision sur une vraie photo, le build avec l'ensemble des données, les temps de calcul et la compatibilité Safari/iPhone restent à vérifier.

## Limites connues

- Le parcours principal reconnaît au mieux une catégorie/plat dominant, pas chaque ingrédient visible.
- Les ingrédients supplémentaires sont ajoutés manuellement à partir de la base nutritionnelle locale.
- Les portions proposées sont des valeurs typiques, non une mesure de la masse photographiée.
- Le scan automatique des quadrants et des tuiles peut produire des faux positifs ; les résultats doivent être vérifiés.
- La compatibilité des workers, d'OffscreenCanvas et de WebAssembly doit être testée sur les appareils cibles.
- GitHub Pages ne permet pas de configurer librement les en-têtes COOP/COEP ; le prototype doit fonctionner avec un seul thread WASM dans ce contexte.

## Sécurité et séparation de production

La photo est traitée par `createImageBitmap`, `OffscreenCanvas` et les sessions ONNX locales. Les ressources de modèles sont chargées depuis la même origine. Aucun code d'envoi d'image vers une API d'analyse externe n'est prévu. Ne pas fusionner cette branche dans `main` et ne pas remplacer l'IA de production avant validation explicite.


## Test d'intégration ONNX réel

Le workflow GitHub Actions s'exécute automatiquement à chaque push sur `ia/nutrilens-prototype` (et peut aussi être lancé manuellement lorsque le workflow est disponible dans l'interface GitHub).
1. Le job télécharge les poids Swin Food-101 INT8 et MobileCLIP-S2 vision INT8 dans `public/models/`, avec mise en cache des fichiers.
2. Il exécute `npm run models:smoke`, qui ouvre réellement les deux graphes avec ONNX Runtime Node et lance une inférence sur un tenseur RGB synthétique.
3. Le test vérifie la création des sessions, les signatures d'entrée, la présence de sorties finies et la taille de la sortie Swin (101 classes).

En local, après `npm install` et `npm run assets:fetch`, lancer `npm run models:smoke`.

Ce smoke test vérifie la compatibilité des fichiers ONNX et du runtime sur CPU. Il ne valide ni la précision sur une vraie photo, ni le temps de calcul sur téléphone, ni le chargement via ONNX Runtime Web/WASM dans un navigateur. Ces essais restent à effectuer séparément.


## Parcours retenu pour l'essai utilisateur

1. Choisir une seule photo du repas et vérifier l'aperçu.
2. Lancer la reconnaissance locale : elle propose au maximum un plat principal.
3. Corriger le nom et la portion en grammes si nécessaire.
4. Ajouter manuellement chaque autre aliment (ex. riz, légumes, sauce, pain) depuis la base locale.
5. Modifier les grammes, supprimer une ligne et vérifier que les cinq totaux changent immédiatement.
6. Comparer les résultats à une référence nutritionnelle fiable et noter les écarts.

L'essai ne doit pas être considéré comme validé tant que le chargement des modèles et de la base nutritionnelle n'a pas été vérifié dans un vrai navigateur mobile. Le test ONNX synthétique de CI n'évalue pas la justesse sur des photos de repas.

## Coût et protection des secrets

- Aucun appel à OpenAI ou à une API de vision payante n'est prévu dans ce prototype.
- Ne pas ajouter de clé API dans le HTML, JavaScript, les fichiers de configuration Vite, les données publiques ou les commits Git.
- Le navigateur ne charge que les modèles et données statiques du prototype depuis son origine ; les photos restent dans le navigateur et le worker.
- Le téléchargement initial des modèles et de la base demande une connexion internet et peut consommer du forfait de données, mais ne déclenche pas de facturation API. Une fois les ressources en cache, la reconnaissance s'exécute localement.
- Si une future version utilise un service distant, elle devra faire l'objet d'une décision séparée, avec clé exclusivement côté serveur et sans activation par défaut.

Voir [`TEST-PLAN.md`](./TEST-PLAN.md) pour le protocole de validation avant toute intégration à VitalFit.
