# Protocole de test réel — NutriLens « plat principal + ajouts manuels »

## But

Décider, sur des repas réellement photographiés et un iPhone, si le prototype est assez fiable pour être intégré à VitalFit. Le test ne cherche PAS à reconnaître plusieurs aliments : l'IA propose au plus un plat principal, et la personne ajoute les autres aliments manuellement.

## Conditions de coût et de confidentialité

- Coût API attendu : 0 €. Aucun compte OpenAI, aucune clé API et aucun endpoint d'analyse distant.
- La reconnaissance tourne dans le navigateur via ONNX Runtime Web/WASM.
- Les modèles et la base nutritionnelle sont téléchargés depuis des ressources publiques lors de la préparation initiale ; cela utilise de la bande passante, pas une API payante.
- Les photos de test doivent rester locales. Ne pas les envoyer à GitHub, à un service d'analyse ou dans une issue.
- Ne jamais committer de secret. Si une clé API apparaît un jour dans l'historique Git, la révoquer immédiatement ; la supprimer du dernier fichier ne suffit pas.

## Préparation technique (avant le test utilisateur)

Dans `prototype-nutrilens/` :

```sh
npm install
npm test
npm run assets:fetch
npm run assets:fetch:prep
# Décompresser tools/data/fndds.zip dans tools/data/fndds/
npm run data:build
npm run data:embeddings
npm run assets:check
npm run models:smoke
npm run build
npm run dev
```

Les commandes de préparation téléchargent les poids et les données publiques. Elles ne doivent pas nécessiter de clé API. La CI actuelle vérifie les tests unitaires, le build et l'inférence ONNX synthétique ; elle ne remplace pas l'essai photo sur appareil.

## Jeu d'essai conseillé

Utiliser 10 photos personnelles, sans visage ni information personnelle, prises avec le téléphone qui servira au quotidien :

1. Un plat simple et reconnaissable (ex. omelette).
2. Un plat de viande ou poisson avec accompagnement.
3. Un plat de pâtes ou riz.
4. Une salade composée.
5. Un sandwich ou burger.
6. Un plat en sauce.
7. Un plat végétarien.
8. Un plat avec aliments partiellement mélangés.
9. Une photo en lumière intérieure moyenne.
10. Une photo prise dans des conditions moins favorables (mais encore lisible).

Pour chaque repas, noter avant l'analyse le nom réel du plat principal et les aliments visibles. Si possible, peser les portions ou conserver les informations de l'emballage pour comparer les quantités et les nutriments. Ne pas utiliser une estimation visuelle comme vérité de référence.

## Scénario à exécuter pour chaque photo

- [ ] Ouvrir la page de test sur Safari iPhone.
- [ ] Sélectionner la photo et vérifier l'aperçu.
- [ ] Vérifier que le statut confirme le traitement local.
- [ ] Lancer l'analyse et chronométrer le délai jusqu'au résultat.
- [ ] Noter si le plat principal est correct, plausible mais imprécis, ou incorrect.
- [ ] Corriger le nom si nécessaire.
- [ ] Ajouter manuellement 2 à 4 ingrédients depuis la recherche locale.
- [ ] Modifier les grammes d'un ingrédient.
- [ ] Supprimer une ligne puis la rajouter.
- [ ] Vérifier que calories, protéines, glucides, lipides et fibres se recalculent immédiatement.
- [ ] Recharger la page et vérifier le comportement attendu : le prototype actuel ne promet pas de sauvegarde durable du repas.
- [ ] Noter les erreurs, lenteurs, blocages et messages incompréhensibles.

## Vérification arithmétique indépendante

Faire aussi un essai de calcul contrôlé avec des valeurs fictives (ce jeu vérifie uniquement les mathématiques, ce ne sont PAS des valeurs nutritionnelles de référence) :

| Ligne | Valeurs pour 100 g | Quantité |
|---|---|---:|
| Aliment A | 100 kcal, 10 g protéines, 20 g glucides, 2 g lipides, 4 g fibres | 150 g |
| Aliment B | 200 kcal, 20 g protéines, 10 g glucides, 5 g lipides, 2 g fibres | 50 g |

Résultat attendu : **250 kcal, 25 g protéines, 35 g glucides, 5,5 g lipides et 7 g fibres**. La somme doit changer dès qu'une quantité est modifiée et diminuer lorsqu'une ligne est supprimée.

## Contrôle confidentialité / clé API

- [ ] Dans les outils développeur du navigateur, vérifier qu'aucune photo n'est envoyée à un domaine tiers.
- [ ] Vérifier que les téléchargements concernent uniquement les ressources statiques attendues (modèles, vocabulaire, embeddings, base nutritionnelle).
- [ ] Rechercher dans les fichiers du prototype toute occurrence de clé, token ou endpoint d'analyse distant.
- [ ] Vérifier qu'aucune photo n'est enregistrée dans localStorage, sessionStorage ou envoyée dans un formulaire.
- [ ] Ne pas ajouter de clé API pour « faire marcher » le test : si l'analyse ne charge pas, diagnostiquer les modèles, leurs chemins et la compatibilité navigateur.

## Feuille de résultats

Pour chaque photo, consigner localement :

| Photo | Plat principal | Délai | Ajouts manuels | Calcul OK | Blocage / remarque |
|---|---|---:|---|---|---|
| 1 à 10 | Correct / plausible / faux | secondes | OK / échec | Oui / non | Note |

## Critères de décision proposés

Le prototype peut passer à une intégration contrôlée si :

- les tests unitaires et le build passent ;
- les deux modèles ONNX s'ouvrent et exécutent une inférence ;
- le flux photo fonctionne sur Safari iPhone sans plantage sur les 10 photos ;
- au moins 7/10 plats principaux sont corrects ou plausibles (sinon, garder la reconnaissance comme suggestion facultative ou la désactiver) ;
- la recherche et l'ajout manuel fonctionnent à chaque essai ;
- les cinq totaux sont exacts dans le test arithmétique et se mettent à jour immédiatement ;
- aucun transfert de photo vers un service tiers n'est observé ;
- le temps de chargement initial et le délai d'analyse sont acceptables sur le téléphone cible.

Ces seuils sont des critères de décision pratiques, pas une preuve scientifique de précision nutritionnelle. Les portions estimées depuis une photo restent approximatives ; les grammes doivent être corrigibles.

## Hors périmètre de cette version

- Détection automatique de plusieurs aliments ou segmentation de l'assiette.
- Reconnaissance d'ingrédients cachés ou de recettes exactes.
- Mesure réelle du poids à partir d'une photo.
- Synchronisation cloud, compte utilisateur ou sauvegarde entre appareils.
- Intégration dans la version publique VitalFit avant validation du test et revue du diff.
