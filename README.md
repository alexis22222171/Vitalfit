# VitalFit

Application personnelle de suivi bien-être.

## Analyse des repas par IA (backend Vercel)

Le site reste hébergé sur GitHub Pages. Le dossier `api/` contient une fonction Vercel qui transmet les photos à l’API OpenAI sans exposer la clé dans le navigateur.

1. Importer ce dépôt dans Vercel et déployer le projet.
2. Dans Vercel > Settings > Environment Variables, ajouter :
   - `OPENAI_API_KEY` : ta clé API OpenAI (ne jamais la mettre dans GitHub).
   - `ALLOWED_ORIGIN` : `https://alexis22222171.github.io`
   - `OPENAI_MODEL` (facultatif) : `gpt-4.1-mini`
3. Redéployer après avoir ajouté les variables.
4. Renseigner l’URL de la fonction Vercel dans le réglage `MEAL_API_URL` du fichier `VitalFit.html`.

La fonction accepte jusqu’à 4 photos JPG, PNG ou WEBP. Elle utilise l’API Responses avec `store: false`, ne crée aucune base de données et ne conserve pas d’historique dans VitalFit. Les données envoyées à l’API restent soumises aux conditions et règles de conservation applicables au compte API OpenAI.

Les estimations nutritionnelles à partir d’images sont approximatives : il faut vérifier et corriger les aliments et portions avant validation.
