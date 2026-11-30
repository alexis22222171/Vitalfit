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


## Réorientation demandée — reconnaissance automatique sans toucher la photo (30 novembre 2026)

Le parcours où l'utilisateur touche chaque aliment est écarté : il ne répond pas au besoin. La recherche doit privilégier une analyse automatique de toute l'assiette, sans intervention avant l'affichage des propositions.

### Piste repérée : segmentation alimentaire FoodSeg103

FoodSeg103 est un jeu de données de segmentation au niveau des pixels : 7 118 images, 103 catégories alimentaires et des masques annotés par ingrédient. Les images retenues contiennent de 2 à 16 ingrédients visibles. La licence du jeu de données est annoncée Apache 2.0. Cela correspond bien mieux au problème « trouver plusieurs aliments dans une même photo » qu'un simple classifieur d'image entière.

Source : https://huggingface.co/datasets/XiaoYuYa/FoodSeg103

Un checkpoint communautaire récent, `arunapb/yolo11l-food-segmentation`, annonce une segmentation d'instances YOLO11l entraînée sur les 103 classes FoodSeg103. Il constitue une piste concrète pour produire automatiquement plusieurs masques et étiquettes à partir d'une seule photo, sans clic de l'utilisateur.

Source : https://huggingface.co/arunapb/yolo11l-food-segmentation

### Réserves techniques importantes

- Le checkpoint est annoncé Apache 2.0 sur sa fiche, mais il faut encore vérifier les fichiers réellement distribués, les conditions des dépendances et la provenance/licence de chaque poids avant de l'intégrer.
- La fiche décrit une utilisation Python avec un fichier `.pt`. Elle ne fournit pas, à ce stade, de preuve qu'un export ONNX fonctionne correctement dans Safari iPhone. Conversion ONNX, opérateurs de segmentation, taille du modèle, vitesse et mémoire restent à tester.
- Le modèle est YOLO11l (grand), ce qui peut être trop lourd pour un téléphone. Il faudra rechercher une variante plus petite ou mesurer si une quantification/export réduit suffisamment le coût sans dégrader les masques.
- FoodSeg103 ne couvre que 103 classes. Certaines catégories sont regroupées (par exemple « chicken duck », « cheese butter ») et la classe « other ingredients » ne donne pas une identité précise.
- Les annotations ignorent les petites zones de moins de 5 % de l'image. De petits ingrédients, herbes, sauces et aliments partiellement cachés peuvent donc être absents ou mal détectés.
- Les résultats d'un modèle entraîné sur ce jeu de données ne garantissent pas la reconnaissance de toutes les cuisines, recettes ou présentations réelles.
- Une segmentation de pixels n'est pas une mesure fiable de masse : la proportion de surface visible ne suffit pas à déduire les grammes sans profondeur, échelle ou hypothèses sur la forme et l'épaisseur. Les quantités devront rester des estimations éditables, clairement signalées.

### Comparaison avec NutriLens

NutriLens reste utile pour ses idées d'architecture locale, son moteur nutritionnel et son intégration ONNX, mais sa segmentation SlimSAM est guidée par des points tactiles. Puisque l'utilisateur ne souhaite pas toucher chaque aliment, ce chemin n'est plus prioritaire.

Le candidat FoodSeg103/YOLO11l est plus proche du besoin : il vise la segmentation multi-classes automatique d'une image. Il n'est toutefois pas encore validé sur le web ni sur iPhone.

### Prochaine étape de travail

1. Vérifier les fichiers, poids, licence et taille du checkpoint YOLO11l FoodSeg103.
2. Chercher une variante légère (YOLO11n/s ou architecture compacte) réellement entraînée pour la segmentation alimentaire multi-ingrédients.
3. Vérifier la possibilité d'export ONNX et l'exécution dans ONNX Runtime Web, sans service d'analyse distant.
4. Faire un test comparatif sur des photos d'assiettes variées : aliments séparés, aliments qui se touchent, sauces, petites portions, éclairages différents.
5. Mesurer sur Safari iPhone le temps d'inférence, le téléchargement initial, la mémoire et le fonctionnement hors ligne.
6. Seulement si les résultats sont satisfaisants, brancher les étiquettes détectées sur la table nutritionnelle VitalFit et proposer des grammes modifiables.

**Décision :** ne pas développer le parcours de segmentation par toucher. Tester d'abord un modèle de segmentation multi-aliments automatique. Aucun changement de la branche principale ni de l'IA actuelle tant que cette piste n'est pas validée.


## Vérification ONNX, taille et licence YOLO — 30 novembre 2026

### Taille et export

- Le checkpoint alimentaire YOLO11l repéré est un fichier `best.pt` de 222 MB. La fiche du dépôt documente uniquement l'utilisation Python avec Ultralytics ; elle ne fournit pas de fichier ONNX prêt à télécharger.
- Ultralytics propose bien des exports ONNX dans sa documentation générale, mais cela ne prouve pas que ce checkpoint précis a déjà été exporté, testé ou validé dans ONNX Runtime Web/Safari.
- Les variantes génériques YOLO11n-seg et YOLO11s-seg ont respectivement 2,9 M et 10,1 M paramètres, contre 27,6 M pour YOLO11l-seg. Elles sont nettement plus compactes en architecture, mais elles sont pré-entraînées sur COCO-Seg (80 classes génériques), pas sur les 103 catégories alimentaires de FoodSeg103. Elles ne remplacent donc pas le checkpoint alimentaire sans entraînement/ajustement spécifique.
- Un dépôt de projet étudiant décrit une piste YOLO11s FoodSeg103 et des exports ONNX/TFLite/CoreML, mais ce dépôt doit être audité séparément : poids exacts, reproductibilité, métriques, licences des données et des modèles. Ce n'est pas encore une preuve de compatibilité iPhone.

### Alerte de licence à résoudre avant toute réutilisation

Une incohérence apparaît entre les métadonnées du checkpoint communautaire (qui déclarent Apache-2.0) et les indications officielles d'Ultralytics : la page officielle précise que les modèles YOLO entraînés ou ajustés avec Ultralytics relèvent par défaut d'AGPL-3.0, et qu'une licence Enterprise est nécessaire si l'on veut éviter de publier l'ensemble du projet sous AGPL-3.0. La fiche officielle YOLO11 sur Hugging Face indique également AGPL-3.0.

Sources :
- https://www.ultralytics.com/license
- https://huggingface.co/Ultralytics/YOLO11
- https://huggingface.co/arunapb/yolo11l-food-segmentation
- https://github.com/atipongsena/FoodSeg-YOLO11-Calorie-Estimation

La déclaration Apache-2.0 du dépôt communautaire ne suffit donc pas à établir que les poids sont réutilisables sous Apache-2.0. Il faut obtenir une clarification fiable sur les droits du checkpoint et examiner les conditions applicables au projet VitalFit avant de l'utiliser. Aucun achat de licence n'est envisagé.

### Décision

Ne pas intégrer ni télécharger les 222 MB dans VitalFit à ce stade. Ne pas considérer le checkpoint comme libre d'utilisation sur la seule base de son étiquette Apache-2.0. La piste reste intéressante techniquement, mais elle est suspendue jusqu'à clarification de licence et preuve d'un export ONNX compatible navigateur.

La suite de recherche doit privilégier un modèle alimentaire multi-instance dont les poids et le code ont une licence cohérente, explicite et compatible avec VitalFit, et dont une version compacte ONNX peut être testée localement. Le Food-101 actuel reste inchangé.


## Décision actualisée — conserver NutriLens comme piste principale (30 novembre 2026)

À la demande de l'utilisateur, NutriLens redevient la base de travail privilégiée. Le banc d'essai d'interface photo → aliments distincts → grammes modifiables → calcul nutritionnel a été jugé concluant lors de son essai ; il ne faut donc pas abandonner cette piste au profit d'une recherche entièrement différente.

Cette décision ne signifie pas que toutes les fonctions NutriLens doivent être reprises telles quelles :
- conserver l'approche locale/hors ligne, l'architecture ONNX et le moteur nutritionnel comme éléments à étudier et réutiliser ;
- conserver le banc d'essai déjà apprécié comme référence de l'expérience utilisateur ;
- ne pas imposer le toucher de chaque aliment comme étape obligatoire, puisque l'utilisateur a indiqué que ce parcours ne lui convient pas ;
- continuer à vérifier comment automatiser au maximum l'identification de plusieurs aliments, et déterminer honnêtement ce que les modèles NutriLens peuvent faire sans interaction ;
- garder la possibilité d'une correction simple des noms et des grammes après l'analyse automatique.

Le candidat YOLO FoodSeg103 reste une piste de comparaison, pas un remplacement décidé de NutriLens. Ses questions de licence, de taille et d'export navigateur ne justifient pas de détourner le projet de NutriLens.

### Prochain jalon concret

Reprendre le prototype NutriLens dans sa branche isolée et avancer par petites étapes : d'abord établir une intégration locale minimale des composants de reconnaissance et de nutrition, puis évaluer les options automatiques de détection multi-aliments. La segmentation guidée SlimSAM peut rester un outil interne d'expérimentation, mais elle ne sera pas présentée comme le parcours utilisateur cible.

Aucune modification de la branche principale VitalFit ni remplacement de l'IA Food-101 tant que le test local et iPhone n'est pas concluant.


## Vérification du benchmark publié et cadrage du flux automatique — 30 novembre 2026

Le README actuel du dépôt NutriLens a été relu à nouveau. Il publie un benchmark plus récent sur 39 photos de repas pour le parcours par défaut « plat principal + accompagnements » :

- 32/39 photos dans la plage d'acceptation calorique ;
- erreur calorique moyenne annoncée : 9,1 % ;
- 80,6 % des plats nommés correctement ;
- 6 plats principaux inventés/mal nommés sur le jeu évalué.

Le mode facultatif de séparation complète, évalué sur un jeu antérieur de 20 photos, obtient de meilleurs scores de nommage et de calories, mais génère 16 plats inventés. Le dépôt explique que ces faux positifs ne peuvent pas être éliminés par un simple seuil de confiance et doivent être repérés puis supprimés par l'utilisateur. Ces mesures sont des résultats publiés par l'auteur du dépôt, sur ses propres jeux et critères ; elles ne constituent pas une validation indépendante ni une garantie sur les repas de VitalFit.

### Conséquence pour l'interface VitalFit

Le premier branchement doit respecter le comportement réellement mesuré :
1. analyser automatiquement la photo entière ;
2. afficher d'abord le plat principal reconnu ;
3. ajouter progressivement les accompagnements détectés quand les passes de recherche les trouvent ;
4. laisser chaque ligne modifiable/supprimable, avec grammes ajustables ;
5. recalculer immédiatement les calories et macros ;
6. signaler clairement qu'il s'agit d'estimations et que des aliments peuvent être manqués ou mal nommés.

La séparation complète en multiples éléments reste une expérimentation secondaire, activable seulement si elle peut être présentée avec ses limites et une validation humaine facile. Ne pas la confondre avec une détection exhaustive d'ingrédients.

### Ordre de raccordement technique

- Priorité 1 : reconnaître le plat principal sur l'image entière avec les composants NutriLens locaux.
- Priorité 2 : reproduire les passes d'accompagnements du plate-analyzer et afficher leurs résultats au fil de l'analyse.
- Priorité 3 : raccorder les résultats au contrat normalizeFoodResult du prototype et au calcul nutritionnel déjà fonctionnel.
- Priorité 4 : mesurer ensuite la séparation complète, les faux positifs, le temps de calcul et la mémoire.

Le prétraitement RGB actuellement présent dans notre worker n'est qu'une étape préparatoire : il ne réalise aucune inférence et ne doit pas être décrit comme une reconnaissance d'aliments. Le prochain changement de code doit donc porter sur l'intégration réelle du premier classifieur local et de ses poids, après audit des licences et du mode de chargement, et non sur une nouvelle simulation d'interface.
