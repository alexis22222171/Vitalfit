export function normalizeFoodSearch(value) {
 return String(value ?? "")
  .replace(/[œŒ]/g, "oe")
  .replace(/[æÆ]/g, "ae")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLocaleLowerCase("fr")
  .trim();
}

export function searchLocalFoods(foods, query, limit = 40) {
 const tokens = normalizeFoodSearch(query).split(/\s+/).filter(Boolean);
 return (Array.isArray(foods) ? foods : []).filter((food) => {
  const name = normalizeFoodSearch(food?.name);
  return tokens.every((token) => name.includes(token));
 }).slice(0, Math.max(0, limit));
}
