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
- Redimensionnement maximum 512 px côté worker.
- Conversion en pixels RGB, sans requête réseau.
- Cette étape prépare les entrées modèle; elle ne constitue pas encore une reconnaissance.
- Compatibilité OffscreenCanvas/createImageBitmap sur les appareils cibles, dont Safari iOS, à vérifier.
