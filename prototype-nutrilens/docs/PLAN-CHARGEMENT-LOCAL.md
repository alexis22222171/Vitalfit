# Plan de chargement des modèles NutriLens

## Ordre de travail

1. Installer et vérifier les ressources locales à l'aide de `npm run assets:check`.
2. Charger ONNX Runtime Web depuis les assets Vite locaux, sans CDN runtime.
3. Charger le classificateur Swin Food-101 : configuration `id2label`, modèle ONNX et preprocessing conforme au modèle.
4. Charger le modèle MobileCLIP vision et la matrice embeddings pré-calculée.
5. Contrôler la cohérence du vocabulaire et la dimension de l'embedding, puis fusionner les scores.
6. Rejeter les images non-alimentaires et n'afficher que les résultats validés par le contrat.
7. Mesurer les temps, mémoire et résultats sur ordinateur et Safari iOS avant d'ajouter la recherche d'accompagnements.

## Structure locale visée

- `public/models/swin-food101/config.json`
- `public/models/swin-food101/onnx/model_int8.onnx`
- `public/models/mobileclip-s2/onnx/vision_model_fp16.onnx`
- `public/data/vocabulary.json`
- `public/data/label-embeddings.json`
- `public/data/label-embeddings.bin`

Les photos doivent rester dans le worker local. Les téléchargements initiaux des modèles sont des fichiers statiques de modèles, jamais des images utilisateur. Aucun endpoint d'analyse photo ne doit être ajouté.

## Points de contrôle technique

- Preprocessing Swin et CLIP différent : ne pas partager une transformation tensorielle unique.
- Préserver l'ordre des classes Food-101 et du vocabulaire CLIP.
- Vérifier le format et la dimension des embeddings, ainsi que l'échelle des scores.
- Les poids MobileCLIP et les autres assets sont soumis à leurs propres conditions : ne pas redistribuer sans vérification.
- GitHub Pages n'offre pas facilement les en-têtes COOP/COEP nécessaires au WASM multithread. Le runtime doit rester compatible avec un seul thread.
- Éviter les modèles lourds dans l'historique Git ; privilégier un stockage d'assets contrôlé et documenté.

## Statut

Ce plan est une checklist d'intégration, pas une déclaration de fonctionnement. Les modèles ne sont pas présents et l'inférence n'est pas encore connectée.
