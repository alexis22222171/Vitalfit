# Étude — prototype de reconnaissance alimentaire NutriLens

## Objectif VitalFit

À partir d'une photo choisie dans VitalFit, reconnaître séparément les aliments visibles, proposer une quantité en grammes modifiable, puis calculer immédiatement calories, glucides, protéines, lipides et fibres. Les photos restent sur l'appareil. Aucun service d'analyse distant ni abonnement payant.

## État actuel de VitalFit

- L'application est une page web/PWA et utilise Transformers.js avec le classifieur ONNX Swin Food-101.
- Le modèle actuel classe principalement une image entière dans une catégorie de plat.
- La liste nutritionnelle de VitalFit existe déjà : elle pourra servir de correspondance pour les aliments reconnus, après vérification des portions et des valeurs.

## Candidat étudié : thejusdutt/nutrilens

Dépôt : https://github.com/thejusdutt/nutrilens

Le projet est annoncé comme une PWA hors ligne, avec inférence locale via ONNX Runtime Web. Son pipeline combine :
- Swin-Food101 pour la classification ;
- MobileCLIP-S2 pour étendre le vocabulaire ;
- SlimSAM pour la segmentation guidée ;
- un estimateur de portions ;
- une base USDA FNDDS pour les nutriments.

Documentation examinée :
- https://github.com/thejusdutt/nutrilens/blob/main/docs/RESEARCH.md
- https://github.com/thejusdutt/nutrilens/blob/main/docs/ARCHITECTURE.md
- https://github.com/thejusdutt/nutrilens/blob/main/README.md

## Limite importante à traiter

Le mode par défaut de NutriLens identifie d'abord un plat principal et recherche certains accompagnements connus. La séparation complète en plusieurs éléments est une action facultative. Le benchmark publié par le projet signale davantage de faux aliments dans ce mode de séparation. Il ne faut donc pas promettre une reconnaissance parfaite ni adopter automatiquement tous les résultats.

Le projet estime les portions à partir d'une seule photo, ce qui reste approximatif. L'interface VitalFit devra laisser l'utilisateur corriger le nom et les grammes avant validation.

## Compatibilité et coût à vérifier

- Le projet annonce environ 180 à 230 Mo de modèles et données à télécharger une première fois.
- Il repose sur ONNX Runtime Web, Web Workers, WASM et éventuellement WebGPU.
- Il faudra tester spécifiquement Safari/iPhone, les performances, la mémoire disponible, la mise en cache et le fonctionnement hors ligne.
- Le code du dépôt est annoncé sous licence MIT ; les poids des modèles et les données ont leurs propres licences à vérifier individuellement avant toute réutilisation.
- Aucun modèle ni fichier volumineux ne doit être copié dans la branche principale avant validation.

## Plan du prototype isolé

1. Auditer les modules nécessaires et leurs licences exactes.
2. Tester d'abord la reconnaissance multi-aliments sur un petit jeu de photos de repas variés.
3. Vérifier si l'utilisateur peut sélectionner/corriger chaque aliment séparément.
4. Relier les aliments reconnus à une table nutritionnelle et recalculer les macros dès que les grammes changent.
5. Mesurer taille du téléchargement, vitesse et stabilité sur iPhone/Safari.
6. Tester le mode hors ligne et confirmer qu'aucune photo n'est envoyée.
7. Comparer les résultats au Food-101 actuellement utilisé dans VitalFit.

## Critères avant intégration dans l'application

- Aucun appel réseau contenant une photo.
- Fonctionnement sans abonnement ni API payante.
- Reconnaissance séparée des éléments réellement visibles, avec correction simple.
- Valeurs nutritionnelles traçables à une base de référence.
- Quantités modifiables ; incertitude clairement signalée.
- Résultats et performances acceptables sur iPhone.
- L'IA actuelle reste disponible tant que le prototype n'a pas passé ces vérifications.

**Statut :** étude et prototype isolé uniquement. L'application publiée et son IA actuelle ne sont pas modifiées.
