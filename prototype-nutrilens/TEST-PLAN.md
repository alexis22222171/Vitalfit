# Protocole de test réel — NutriLens sur iPhone et Android

## Objectif

Valider le prototype sur appareils réels avant son intégration à VitalFit. Le parcours retenu est volontairement simple : l'IA propose au plus un plat principal ; l'utilisateur ajoute les autres aliments manuellement.

## Navigateurs cibles

- iPhone : Safari (version iOS courante).
- Android : Chrome (version courante). Safari n'est pas le navigateur natif d'Android.
- Tester en Wi-Fi puis, si possible, en réseau mobile pour mesurer le téléchargement initial.

## Coût et confidentialité

- Coût API attendu : 0 €. Aucun compte OpenAI, aucune clé API et aucun endpoint d'analyse payant.
- L'inférence doit s'exécuter dans le navigateur via ONNX Runtime Web/WASM.
- Les poids des modèles et les données publiques sont téléchargés au préalable ; cela consomme de la bande passante, pas une API payante.
- Les photos de test ne doivent pas être envoyées à GitHub, à un service d'analyse ou dans une issue.
- Ne jamais committer de secret. Si une clé API est un jour exposée dans l'historique Git, la révoquer immédiatement.

## Préparation des ressources

Dans le dossier `prototype-nutrilens/` :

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

Les téléchargements de modèles et de données publiques ne nécessitent pas de clé API. La CI avec tenseurs synthétiques vérifie le chargement/inférence technique des modèles, pas la qualité de reconnaissance sur des photos de repas.

## Jeu d'essai : 10 photos

Utiliser des photos personnelles de repas, sans visage ni information personnelle :

1. Plat simple et reconnaissable (omelette, par exemple).
2. Viande ou poisson avec accompagnement.
3. Pâtes ou riz.
4. Salade composée.
5. Sandwich ou burger.
6. Plat en sauce.
7. Plat végétarien.
8. Aliments partiellement mélangés.
9. Photo en lumière intérieure moyenne.
10. Photo en éclairage moins favorable, mais encore lisible.

Pour chaque photo, noter le plat principal connu avant l'analyse. Pour comparer les portions, privilégier une pesée ou les informations d'emballage : une photo ne mesure pas réellement les grammes.

## Scénario par photo

- [ ] Ouvrir la page de test dans Safari (iPhone) ou Chrome (Android).
- [ ] Sélectionner la photo et vérifier l'aperçu.
- [ ] Vérifier que le statut indique un traitement local.
- [ ] Lancer l'analyse et chronométrer le délai.
- [ ] Classer le plat principal : correct, plausible mais imprécis, ou incorrect.
- [ ] Corriger le nom si nécessaire.
- [ ] Ajouter manuellement 2 à 4 ingrédients depuis la recherche locale.
- [ ] Modifier la quantité en grammes.
- [ ] Supprimer une ligne puis la rajouter.
- [ ] Vérifier que calories, protéines, glucides, lipides et fibres se recalculent immédiatement.
- [ ] Noter les ralentissements, erreurs, blocages et messages peu clairs.

## Contrôle arithmétique indépendant

Ces données fictives servent uniquement à vérifier les mathématiques, pas à représenter des aliments réels :

| Aliment | Pour 100 g | Quantité |
|---|---|---:|
| A | 100 kcal, 10 g protéines, 20 g glucides, 2 g lipides, 4 g fibres | 150 g |
| B | 200 kcal, 20 g protéines, 10 g glucides, 5 g lipides, 2 g fibres | 50 g |

Résultat attendu : **250 kcal, 25 g protéines, 35 g glucides, 5,5 g lipides et 7 g fibres**. Les totaux doivent changer immédiatement lorsqu'une quantité est modifiée ou qu'une ligne est supprimée.

## Confidentialité : vérification réseau

Avec les outils développeur (ou un proxy de diagnostic), vérifier que :
- aucune photo n'est envoyée à un domaine tiers ;
- les requêtes réseau correspondent seulement aux fichiers de l'application et aux ressources statiques prévues ;
- aucune clé API ou aucun token n'est présent dans les fichiers livrés au navigateur ;
- aucune photo n'est persistée dans localStorage/sessionStorage ou transmise à un formulaire.

Ne pas ajouter une clé API pour réparer un échec : diagnostiquer les chemins de modèles, les téléchargements, la mémoire et la compatibilité du navigateur.

## Tableau de résultats

| Photo | Appareil / navigateur | Plat principal | Délai | Ajouts manuels | Calcul OK | Notes |
|---|---|---|---:|---|---|---|
| 1–10 | iPhone/Safari ou Android/Chrome | Correct / plausible / faux | secondes | OK / échec | Oui / non | |

## Critères proposés avant intégration

- Tests unitaires et build réussis.
- Modèles ONNX chargés et inférence technique exécutée.
- Parcours photo terminé sans plantage sur les deux appareils.
- Au moins 7/10 plats principaux corrects ou plausibles ; sinon, garder la reconnaissance facultative ou la désactiver.
- Ajout manuel, modification et suppression d'ingrédients fonctionnels à chaque essai.
- Totaux nutritionnels exacts sur le jeu arithmétique.
- Aucun transfert de photo vers un service tiers.
- Temps de chargement initial et délai d'analyse acceptables sur les téléphones cibles.

Ces seuils sont des critères pratiques, pas une validation scientifique de la précision nutritionnelle. Les portions suggérées par l'image restent approximatives et doivent rester corrigibles.

## Hors périmètre

- Reconnaissance automatique de plusieurs aliments ou segmentation de l'assiette.
- Détermination exacte des ingrédients cachés ou de la recette.
- Mesure du poids réel à partir d'une photo.
- Synchronisation cloud ou compte utilisateur.
- Intégration dans la version publique VitalFit avant validation du test et revue du code.
