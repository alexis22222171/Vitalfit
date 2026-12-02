export function normalizeFoodSearch(value) {
 return String(value ?? "")
  .replace(/[œŒ]/g, "oe")
  .replace(/[æÆ]/g, "ae")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLocaleLowerCase("fr")
  .replace(/[^a-z0-9]+/g, " ")
  .trim();
}

export function searchLocalFoods(foods, query, limit = 100) {
 const tokens = normalizeFoodSearch(query).split(/\\s+/).filter(Boolean);
 return (Array.isArray(foods) ? foods : []).filter((food) => {
  const searchable = [food?.name, ...(Array.isArray(food?.aliases) ? food.aliases : [])];
  const words = searchable.flatMap(value => normalizeFoodSearch(value).split(/\\s+/).filter(Boolean));
  return tokens.every((token) => words.some((word) => word.startsWith(token)));
 }).slice(0, Math.max(0, limit));
}
