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


## Audit technique approfondi — 30 novembre 2026

Le README et les documents techniques du dépôt ont été relus directement. Ils précisent plusieurs points importants qui corrigent l'estimation initiale.

### Ce que NutriLens fait réellement

- Le flux principal classe d'abord la photo entière, puis cherche certains accompagnements connus. Ce n'est pas une détection automatique exhaustive de chaque ingrédient.
- Le mode « séparer les plats » est facultatif et interactif. Il utilise des propositions de régions et une fusion des régions, mais le benchmark publié sur 20 photos signale 16 plats inventés dans ce mode. L'utilisateur doit repérer et supprimer les faux positifs.
- L'architecture recommandée pour plusieurs plats repose aussi sur le toucher de chaque zone de la photo : segmentation guidée, reclassification du recadrage, puis estimation de portion. C'est plus honnête qu'une promesse de détection automatique parfaite.
- Le benchmark « plat principal + accompagnements » publié dans le README porte sur 39 photos : 32/39 calories dans la plage d'acceptation, 80,6 % des plats nommés correctement, et 6 plats principaux mal identifiés. Ces chiffres sont ceux publiés par l'auteur, pas une validation indépendante de VitalFit.
- L'estimation des grammes est une approximation à partir d'une portion typique, d'une géométrie de plat et/ou d'un masque. Les grammes et les nutriments doivent rester modifiables et accompagnés d'une indication d'incertitude.

### Modèles et poids relevés dans docs/MODELS.md

| Composant | Taille indiquée |
|---|---:|
| Swin-Food101 int8 | 93,3 MB |
| MobileCLIP-S2 vision fp16 | 71,7 MB |
| SlimSAM encoder + decoder | 13,8 MB |
| Embeddings de vocabulaire | environ 0,5 MB |
| Base nutritionnelle | 238 aliments × 31 nutriments |

Le téléchargement initial est donc conséquent (le README annonce environ 230 MB de modèles et données). Les modèles sont chargés à la demande et mis en cache localement. Le mode par défaut est WASM ; WebGPU est expérimental/optionnel dans ce projet.

### Compatibilité et licences : points bloquants à lever

- La documentation lue décrit ONNX Runtime Web, Web Workers, WASM SIMD et une configuration COOP/COEP pour le multithreading. Notre VitalFit est actuellement une page HTML autonome hébergée sur GitHub Pages : une intégration directe des modules NutriLens demanderait une vraie chaîne de build ES modules, des fichiers statiques et un service worker, pas un simple copier-coller.
- La documentation consultée ne fournit pas de preuve de tests sur Safari/iPhone. La compatibilité et la mémoire iOS restent donc **non vérifiées**.
- Le code NutriLens est annoncé MIT. En revanche, MobileCLIP-S2 est indiqué sous licence Apple AML « research » ; cette licence doit être examinée avant toute redistribution ou usage autre que recherche. Les licences des données doivent aussi être respectées. L'ODbL d'Open Food Facts ne concerne pas automatiquement toutes les données USDA, mais le projet précise que sa table dérivée Open Food Facts conserve l'ODbL.
- Les poids des modèles et les données ne doivent pas être considérés comme libres de toute restriction au seul motif que le code est MIT.

### Décision pour VitalFit

Ne pas importer l'application NutriLens entière : elle contient un journal, des objectifs, des codes-barres et beaucoup d'écrans qui feraient doublon avec VitalFit. Réutiliser éventuellement uniquement les bibliothèques nécessaires (prétraitement, reconnaissance, segmentation, estimation de portions, moteur nutritionnel), après audit de licence et tests.

### Prochaine étape de prototype

1. Créer un banc d'essai indépendant de l'application publiée, dans cette branche.
2. Reproduire le parcours photo → aliments séparés/corrigeables → grammes modifiables → recalcul nutritionnel.
3. D'abord utiliser des résultats simulés pour valider l'interface et les calculs, sans prétendre que le modèle reconnaît déjà les aliments.
4. Ensuite seulement, intégrer progressivement les modèles locaux et mesurer le téléchargement, la mémoire, les performances et le réseau sur Safari iPhone.
5. Garder l'IA Food-101 de VitalFit intacte tant que le test comparatif n'est pas concluant.

**Statut après audit :** dépôt et architecture examinés ; aucun modèle n'a encore été intégré ni testé sur iPhone. Aucune modification de la branche principale VitalFit.


**Statut :** audit technique réalisé et prochaine étape définie ; aucun modèle n'a encore été intégré ni testé sur iPhone. La branche principale VitalFit et son IA actuelle restent inchangées.


## Étape suivante — audit des modules réutilisables (30 novembre 2026)

Les manifestes et le code des modules du dépôt NutriLens ont été consultés directement :

- `@nutrilens/food-segmentation` est annoncé MIT et encapsule SlimSAM via ONNX Runtime. Son API prend une ou plusieurs coordonnées de points (positifs/négatifs) sur l'image, puis renvoie un masque, une boîte englobante et une fraction de surface.
- Le code de segmentation montre explicitement un parcours guidé : l'utilisateur touche la zone de l'aliment, le modèle segmente cette zone. Cela permet d'isoler un aliment à la fois, mais ne constitue pas un détecteur automatique qui trouve tous les ingrédients sans intervention.
- Le paquet `@nutrilens/food-recognition` est annoncé MIT et combine classification Food-101 et tête CLIP à vocabulaire ouvert. Cette déclaration de licence du code ne règle pas à elle seule les licences des poids téléchargés.
- Le paquet `@nutrilens/nutrition-engine` est annoncé MIT ; sa base dérivée et ses fichiers de données gardent leurs propres obligations de licence et d'attribution.
- Le dépôt est un monorepo npm workspaces en ES modules. Son worker d'inférence importe les paquets internes et utilise ONNX Runtime. Une intégration dans la page HTML monolithique actuelle n'est donc pas un simple script à ajouter : il faut une petite chaîne de build et un worker séparé.

### Choix technique pour la première intégration réelle

Construire un prototype guidé et local, par étapes :
1. conserver la sélection photo locale ;
2. permettre de toucher une zone d'aliment sur la photo ;
3. segmenter cette zone avec SlimSAM et afficher le contour pour validation ;
4. classifier le recadrage/segment isolé avec le modèle local ;
5. proposer une correspondance nutritionnelle, avec nom et grammes modifiables ;
6. permettre de répéter l'opération pour chaque élément du repas et recalculer les totaux.

Ce premier jalon ne doit pas prétendre détecter seul tous les ingrédients. Il permet de valider la segmentation et la reconnaissance d'un élément choisi, puis d'étudier une détection plus automatique séparément.

### Conditions toujours bloquantes

- Vérifier les licences exactes des poids SlimSAM, Swin et CLIP, et des bases nutritionnelles avant de les redistribuer.
- Écarter ou remplacer tout poids dont les conditions ne conviennent pas à une application personnelle distribuée.
- Mesurer les téléchargements, la mémoire et le fonctionnement Safari/iPhone.
- Vérifier dans l'onglet Réseau qu'aucune photo ni donnée d'image n'est envoyée à un serveur. Seuls les fichiers de modèle autorisés peuvent être téléchargés.
- Ne pas toucher à `main` ni remplacer l'IA Food-101 existante à ce stade.

**Statut :** les interfaces des modules de segmentation, reconnaissance et nutrition ont été inspectées ; aucun poids n'a été intégré ou validé sur iPhone. La prochaine tâche de code est un petit prototype séparé de segmentation guidée avec un poids dont la licence aura été vérifiée.
