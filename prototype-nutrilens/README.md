# VitalFit — NutriLens

NutriLens est publié sur le site VitalFit à l'adresse https://alexis22222171.github.io/Vitalfit/nutrilens/. Le code source et les évolutions du prototype restent suivis sur la branche `ia/nutrilens-prototype`; le déploiement public est piloté par `.github/workflows/publish-vitalfit-nutrilens.yml` sur `main`.

## Parcours produit

- Une photo sert à proposer un seul plat principal.
- Les autres aliments sont ajoutés manuellement par l'utilisateur.
- Le nom et la portion en grammes restent modifiables ; chaque ligne peut être supprimée.
- Calories, protéines, glucides, lipides et fibres sont recalculés localement.
- La portion proposée est indicative : une photo ne permet pas de peser réellement un aliment.

## Architecture technique actuelle

- Reconnaissance d'image locale avec Swin Food-101 ONNX (un seul modèle de classification).
- Exécution dans un worker avec ONNX Runtime Web/WASM.
- Les ressources modèle et la base nutritionnelle sont chargées depuis la même origine.
- Les aliments supplémentaires sont sélectionnés dans la base USDA FNDDS préparée localement.
- Aucune API de vision distante, aucune clé API, aucun coût d'appel API.
- Les photos ne quittent pas le navigateur.

## Modèle et licences

Le classificateur utilisé est [onnx-community/swin-finetuned-food101-ONNX](https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX), annoncé sous Apache-2.0. Le modèle a publié un résultat de validation de 92,1 % sur Food-101 ; ce chiffre n'est pas une garantie de précision sur les photos d'utilisateurs.

MobileCLIP-S2 a été retiré du chemin d'exécution : la licence Apple AMLR du modèle original limite l'usage à la recherche non commerciale et exclut le développement d'un produit/service commercial. Le prototype n'utilise donc plus ses poids, embeddings ni son encodeur texte.

Les données et scripts nutritionnels amont ont leurs propres conditions d'utilisation : vérifier chaque licence et attribution avant toute diffusion publique. La base FNDDS est issue de USDA FoodData Central.

## Préparer localement les ressources

Depuis ce dossier :

```sh
npm install
npm run assets:fetch
npm run assets:fetch:prep
# Décompresser tools/data/fndds.zip dans tools/data/fndds/
npm run data:build
npm run assets:check
npm test
npm run models:smoke
npm run build
npm run dev
```

Le dossier extrait de FNDDS doit contenir un sous-dossier `FoodData*` avec `food.csv`, `nutrient.csv`, `food_nutrient.csv` et `food_portion.csv`. `data:build` génère le vocabulaire runtime et la base nutritionnelle. Les ressources modèle et données générées ne sont pas commitées dans Git.

## Contrôles et limites

Le workflow GitHub Actions lance les tests unitaires, le build, télécharge le modèle Swin et exécute une inférence ONNX synthétique. Ce smoke test confirme que le graphe s'ouvre et renvoie 101 scores finis ; il ne valide pas la précision alimentaire.

Le déploiement public réussi confirme la construction et la publication du site, mais ne remplace pas les essais sur appareils réels. Restent à valider : analyse de vraies photos, temps de calcul sur iPhone Safari et Android Chrome, chargement ONNX Runtime Web/WASM sur ces navigateurs et contrôle réseau/privacy.

GitHub Pages ne permet pas de définir librement les en-têtes COOP/COEP ; l'application doit donc fonctionner avec un seul thread WASM dans ce contexte.

Le classificateur Food-101 ne possède pas de classe explicite « non alimentaire » ; les photos non alimentaires peuvent donc recevoir une proposition erronée. L'interface doit toujours laisser l'utilisateur corriger le résultat.

## Sécurité et séparation de production

Ne pas ajouter de secret ou de clé API au front-end, aux fichiers de configuration ou aux commits. NutriLens est actuellement publié comme outil de test à l'adresse ci-dessus ; ne pas présenter sa reconnaissance ou ses portions comme validées tant que les essais réels ne sont pas terminés.

Voir [TEST-PLAN.md](./TEST-PLAN.md) pour le protocole de test sur appareils réels.

## Résultats de préparation automatisée (2 décembre 2026)

Le workflow GitHub Actions `46860243552` a réellement téléchargé Swin Food-101, USDA FNDDS et le vocabulaire, extrait FNDDS et généré la base locale : **238 aliments mappés, 0 sans correspondance**, 160 Ko JSON bruts. Les contrôles Atwater, plages plausibles, 37 références nutritionnelles de référence, doublons autorisés et seuils protéiques ont tous réussi. La vérification runtime confirme 238 aliments détectables couverts par la base. Le modèle ONNX a été ouvert et a renvoyé 101 scores finis sur une entrée synthétique.

Le workflow de publication GitHub Pages `46870580166` est terminé avec succès : les tests, la compilation, l'assemblage du site VitalFit avec `/nutrilens/` et le déploiement sont verts.

**Non encore validé :** précision sur photos réelles, performances iPhone Safari / Android Chrome et comportement réseau sur appareils réels.
