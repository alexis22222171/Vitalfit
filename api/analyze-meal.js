module.exports = async function handler(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || 'https://alexis22222171.github.io';
  const origin = req.headers.origin;
  if (origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
  if (origin && origin !== allowedOrigin) return res.status(403).json({ error: 'Origine non autorisée.' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'La clé API OpenAI n’est pas encore configurée sur le serveur.' });

  try {
    const images = req.body && req.body.images;
    if (!Array.isArray(images) || images.length < 1 || images.length > 4) {
      return res.status(400).json({ error: 'Ajoute entre 1 et 4 photos.' });
    }
    const imageParts = [];
    let totalLength = 0;
    for (const dataUrl of images) {
      if (typeof dataUrl !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) {
        return res.status(400).json({ error: 'Format de photo non pris en charge. Utilise JPG, PNG ou WEBP.' });
      }
      totalLength += dataUrl.length;
      imageParts.push({ type: 'input_image', image_url: dataUrl, detail: 'high' });
    }
    if (totalLength > 3500000) return res.status(413).json({ error: 'Les photos sont trop volumineuses. Essaie avec des photos plus légères.' });

    const input = [{
      role: 'user',
      content: [
        { type: 'input_text', text: `Analyse ces photos du même repas. Ne compte pas deux fois un aliment visible sur plusieurs photos. Identifie uniquement les aliments raisonnablement visibles. Estime pour chaque aliment une portion en grammes et les nutriments correspondants. Si la quantité ou l'identification est incertaine, indique-le clairement et utilise une estimation prudente. N'invente pas les ingrédients invisibles. Réponds uniquement en JSON valide avec cette structure :
{
  "foods": [
    {
      "name": "nom de l'aliment",
      "quantity": "portion lisible, ex. 150 g",
      "grams": 150,
      "calories": 200,
      "protein_g": 10,
      "carbs_g": 20,
      "fiber_g": 4,
      "fat_g": 8,
      "confidence": "moyenne",
      "note": "hypothèse ou incertitude utile"
    }
  ],
  "meal_tip": "courte remarque facultative"
}
Toutes les valeurs nutritionnelles sont des estimations pour la portion indiquée. Utilise des nombres, pas des chaînes, pour les nutriments et les grammes. Si aucun aliment n'est identifiable, renvoie foods vide.` },
        ...imageParts
      ]
    }];

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.OPENAI_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        store: false,
        input,
        text: { format: { type: 'json_object' } },
        max_output_tokens: 1800
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error('OpenAI API error:', data.error && data.error.message);
      return res.status(502).json({ error: 'Le service d’analyse a rencontré un problème. Réessaie dans un instant.' });
    }
    const outputText = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(part => part.type === 'output_text')
      .map(part => part.text)
      .join('');
    if (!outputText) return res.status(502).json({ error: 'L’IA n’a pas renvoyé de résultat exploitable.' });
    const result = JSON.parse(outputText);
    if (!Array.isArray(result.foods)) throw new Error('Invalid food result');
    return res.status(200).json({
      foods: result.foods.slice(0, 20),
      meal_tip: typeof result.meal_tip === 'string' ? result.meal_tip : ''
    });
  } catch (error) {
    console.error('Meal analysis error:', error.message);
    return res.status(500).json({ error: 'Impossible d’analyser ces photos. Vérifie leur format et réessaie.' });
  }
};
