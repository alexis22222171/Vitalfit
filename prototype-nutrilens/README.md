# VitalFit — prototype d'intégration NutriLens

Ce sous-projet isolé prépare une intégration locale progressive. Il ne contient pas encore de modèle, et ne prétend pas effectuer de reconnaissance réelle.

## Objectifs
- conserver la photo sur le navigateur ;
- isoler l'inférence dans un worker ;
- rendre les résultats d'aliments et leurs quantités éditables ;
- calculer les macros côté navigateur ;
- vérifier l'absence de requêtes contenant les images.

## Démarrer
```
npm install
npm run dev
```

## Étapes à valider avant le modèle
1. Ajouter un moteur d'inférence web et un worker.
2. Choisir et auditer les poids NutriLens, licence et attribution.
3. Définir un format de résultat normalisé (nom, confiance, quantité estimée, nutriments).
4. Tester sur Safari iPhone et mesurer mémoire, latence, téléchargement.
5. Contrôler le réseau : aucune photo ne doit quitter l'appareil.

La page HTML existante du banc d'essai reste la référence UX. Ce scaffold ne la remplace pas et n'affecte pas la branche principale.


## Prétraitement local ajouté
- Worker reçoit un Blob image.
- Orientation EXIF appliquée au décodage de la photo.
- Redimensionnement normalisé à 1 280 px sur le plus grand côté, comme le prétraitement NutriLens.
- Extraction des pixels RGBA attendus par son format `RawImage`, sans requête réseau.
- Cette étape prépare les entrées modèle; elle ne constitue pas encore une reconnaissance.
- Compatibilité OffscreenCanvas/createImageBitmap sur les appareils cibles, dont Safari iOS, à vérifier.


## Analyse automatique NutriLens — intégration ciblée

L'audit du dépôt amont confirme que son parcours automatique par défaut ne segmente pas tous les ingrédients. Il procède ainsi :

1. classification de la photo entière avec Swin Food-101 + MobileCLIP-S2 et fusion des scores ;
2. affichage immédiat du plat principal ;
3. si ce plat possède une liste d'accompagnements connus, classification de quatre quadrants ;
4. seconde passe facultative sur les huit tuiles extérieures d'une grille 3×3, avec un seuil plus strict ;
5. conversion des accompagnements retenus en portions typiques, puis édition possible dans l'interface.

Les modules amont utiles sont `@nutrilens/food-recognition`, `@nutrilens/plate-analyzer`, `@nutrilens/image-preprocess`, `@nutrilens/portion-estimator` et `@nutrilens/nutrition-engine`. Le code de ces paquets est annoncé MIT. Le modèle Swin Food-101 est indiqué Apache-2.0 ; MobileCLIP-S2 est soumis à la licence Apple AML, à vérifier avant redistribution. Les fichiers de modèles sont téléchargés séparément et ne sont pas inclus dans le dépôt de code.

### Chargement des modèles requis

Le script amont télécharge notamment :
- Swin Food-101 `model_int8.onnx` ;
- MobileCLIP-S2 `vision_model_fp16.onnx` ;
- les embeddings de vocabulaire pré-calculés (le text encoder n'est utilisé qu'au build) ;
- SlimSAM encoder et decoder ONNX, uniquement pour les fonctions de segmentation/portions qui en ont besoin.

Le modèle CLIP vision fp16 est retenu par l'auteur amont car la quantification int8 dégrade fortement ses similarités. Ne pas remplacer ce fichier par un int8 sans refaire les mesures.

### Étape de développement en cours

Le prototype conserve pour l'instant son prétraitement RGB local et son contrat de résultats éditables. La prochaine intégration nécessite d'importer les modules MIT amont dans une petite structure npm workspaces/Vite, d'ajouter `onnxruntime-web`, puis de charger les fichiers ONNX et le vocabulaire dans le worker. Le premier jalon sera la classification entière de l'image ; les deux passes d'accompagnements viendront ensuite. Les modèles ne doivent pas être copiés dans Git : ils seront servis comme ressources statiques et mis en cache localement.

Aucune inférence réelle n'est encore branchée dans ce prototype. La compatibilité Safari/iPhone, les licences des poids et la taille réelle du téléchargement restent à vérifier avant déploiement.


## Préparation ONNX Runtime dans Vite

- La dépendance `onnxruntime-web` est fixée à la version 1.27.0.
- `predev` et `prebuild` exécutent `scripts/copy-ort-assets.mjs` pour copier les binaires WASM vers `public/ort`.
- `vite.config.js` configure les workers ES modules et les en-têtes COOP/COEP en développement/preview.
- `src/ort-runtime.js` centralise les chemins WASM et choisit un seul thread hors contexte cross-origin isolé.

Ces fichiers préparent l'environnement, mais le worker d'analyse n'importe pas encore le runtime et ne charge aucun modèle. Le retour visuel « image préparée » confirme uniquement le décodage orienté, le redimensionnement et l'extraction RGBA locale. Aucun build ou test Safari n'a encore été exécuté.


## Chargeur local des modèles (premier jalon)

Le module `src/model-loader.js` vérifie maintenant la configuration Swin, l'alignement du vocabulaire et la taille des embeddings, puis crée les deux sessions ONNX avec le fournisseur WASM. Toutes les ressources sont résolues sur la même origine que l'application. Il ne contacte aucun service d'analyse externe.

Ce module est une brique de chargement, pas encore le pipeline de reconnaissance : le worker ne l'appelle pas encore, les poids ne sont pas présents et le prétraitement spécifique Swin/CLIP ainsi que la fusion des scores restent à raccorder. Les sessions ONNX créées ne suffisent donc pas à produire des aliments détectés.


### Worker relié au chargeur ONNX

Le worker importe maintenant ONNX Runtime et le chargeur de modèles. Il prépare l'image, puis tente de charger les deux sessions à partir des ressources locales ; la promesse de chargement est conservée pour éviter de recréer les sessions à chaque photo. En cas d'échec, l'interface reçoit un message explicite et l'analyse reste marquée indisponible.

Important : ce raccordement valide uniquement le chemin de chargement. Même si les deux sessions sont créées, aucune prédiction n'est encore calculée : les entrées Swin/CLIP, leurs prétraitements distincts, l'inférence, la fusion des scores et l'identification des accompagnements automatiques ne sont pas encore raccordés. Le worker ne doit pas présenter de détection tant que ces étapes ne sont pas terminées.
