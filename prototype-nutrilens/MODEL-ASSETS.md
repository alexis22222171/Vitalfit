# Ressources locales NutriLens — inventaire d'intégration

Ce fichier décrit les ressources nécessaires au premier jalon de reconnaissance.
Aucun poids de modèle n'est actuellement inclus dans ce prototype.

## Fichiers requis pour la reconnaissance de plat

| Fichier | Rôle | Utilisation |
|---|---|---|
| `models/swin-food101/config.json` | Table `id2label` | Construire les 101 étiquettes dans l'ordre des indices |
| `models/swin-food101/onnx/model_int8.onnx` | Classificateur Food-101 | Classification de l'image entière |
| `models/mobileclip-s2/onnx/vision_model_fp16.onnx` | Encodeur visuel MobileCLIP-S2 | Embedding de l'image |
| `data/vocabulary.json` | Vocabulaire canonique | Identifiants, noms, correspondance Food-101 et classes non-alimentaires |
| `data/label-embeddings.json` | Métadonnées d'embeddings | Dimension, nombre de lignes, échelle CLIP |
| `data/label-embeddings.bin` | Matrice Float32 normalisée | Une ligne par entrée de `vocabulary.json`, même ordre |
| `data/nutrition-db.json` | Base nutritionnelle FNDDS | Valeurs par 100 g et portions de référence pour les aliments reconnus |

Les embeddings texte sont pré-calculés pendant la préparation des ressources. Le text encoder et son tokenizer ne sont pas nécessaires dans le navigateur.

## Ressources non nécessaires au premier jalon

SlimSAM (encodeur et décodeur ONNX) et les ressources du moteur de portions ne seront ajoutés qu'après validation de la reconnaissance principale. La détection automatique des accompagnements par tuiles est également une étape ultérieure.

## Contrôles bloquants avant chargement

1. Vérifier la présence de chaque fichier requis, y compris la base nutritionnelle FNDDS.
2. Vérifier que `label-embeddings.bin` contient exactement `count × dim` valeurs Float32.
3. Vérifier que `count` correspond au nombre d'entrées du vocabulaire.
4. Vérifier que l'ordre du vocabulaire est identique à l'ordre de génération des embeddings.
5. Vérifier que les 101 étiquettes Swin sont indexées dans l'ordre numérique de `id2label`.
6. Vérifier que la base nutritionnelle contient des fiches exploitables avec les cinq nutriments requis (kcal, protéines, glucides, lipides, fibres).\n7. Vérifier les licences et attributions propres à chaque poids avant toute redistribution.

## Licences

Le code des paquets NutriLens consultés est annoncé MIT. Le modèle Swin-Food101 est indiqué Apache-2.0. MobileCLIP-S2 est soumis à la licence Apple AML : son usage et sa redistribution doivent être vérifiés avant de publier les poids. Le code de ce prototype ne doit pas être interprété comme une autorisation de redistribuer ces fichiers.

## Confidentialité

Les photos doivent être décodées, prétraitées et inférées localement. Aucun endpoint distant ne doit recevoir une photo ou ses pixels. Les ressources de modèles peuvent être téléchargées séparément, puis conservées dans le cache local ; ce téléchargement ne doit jamais inclure les photos de l'utilisateur.
