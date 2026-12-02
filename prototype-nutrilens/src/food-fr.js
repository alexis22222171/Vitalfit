// French labels and everyday search terms for the offline USDA/FNDDS catalogue.
// Nutrient values remain attached to their original USDA food records.
const PHRASES = {
  "apple pie":"tarte aux pommes","beef carpaccio":"carpaccio de boeuf","beef tartare":"tartare de boeuf",
  "boiled egg":"oeuf dur","scrambled eggs":"oeufs brouilles","fried egg":"oeuf au plat",
  "chicken curry":"curry de poulet","butter chicken":"poulet au beurre","general tso chicken":"poulet du general tao",
  "french fries":"frites","potato chips":"chips","mashed potatoes":"puree de pommes de terre",
  "plain rice":"riz nature","fried rice":"riz saute","brown rice":"riz complet","white rice":"riz blanc",
  "chocolate cake":"gateau au chocolat","chocolate bar":"barre de chocolat","ice cream":"glace",
  "green salad":"salade verte","caesar salad":"salade cesar","tomato soup":"soupe a la tomate",
  "spring roll":"nem","spring rolls":"nems","fresh spring roll":"rouleau de printemps",
  "lobster roll sandwich":"sandwich au homard","grilled cheese":"croque au fromage",
  "peanut butter":"beurre de cacahuete","cottage cheese":"fromage cottage","cream cheese":"fromage frais",
  "french toast":"pain perdu","panna cotta":"panna cotta","foie gras":"foie gras",
  "steamed broccoli":"brocoli vapeur","refried beans":"haricots frits en puree",
  "fish and chips":"poisson pane et frites","fish sticks":"batonnets de poisson",
  "chicken breast":"blanc de poulet","chicken thigh":"cuisse de poulet",
  "ground beef":"boeuf hache","roast beef":"rosbif","pork chop":"cote de porc",
  "tuna salad":"salade de thon","egg salad":"salade aux oeufs","potato salad":"salade de pommes de terre",
  "fruit salad":"salade de fruits","vegetable soup":"soupe de legumes","chicken soup":"soupe au poulet",
  "tomato sauce":"sauce tomate","soy milk":"lait de soja","almond milk":"lait d amande",
  "oatmeal":"porridge","french baguette":"baguette","whole wheat bread":"pain complet",
  "plain yogurt":"yaourt nature","greek yogurt":"yaourt grec","blue cheese":"fromage bleu",
  "macaroni and cheese":"macaronis au fromage","baked potato":"pomme de terre au four",
  "sweet potato":"patate douce","green beans":"haricots verts","brussels sprouts":"choux de bruxelles",
  "bell pepper":"poivron","mushroom":"champignon","mushrooms":"champignons",
  "avocado toast":"tartine a l avocat","beet salad":"salade de betteraves",
  "chocolate chip cookie":"cookie aux pepites de chocolat","pancake":"crepe epaisse",
  "waffle":"gaufre","donut":"beignet","doughnut":"beignet","brownie":"brownie",
  "lasagna":"lasagnes","spaghetti":"spaghettis","pizza":"pizza","hamburger":"hamburger",
  "cheeseburger":"cheeseburger","hot dog":"hot dog","sushi":"sushis","sashimi":"sashimi",
  "tuna tartare":"tartare de thon","shrimp":"crevette","salmon":"saumon","cod":"cabillaud",
  "tilapia":"tilapia","lobster":"homard","crab":"crabe","scallop":"coquille saint jacques",
  "bacon":"bacon","sausage":"saucisse","ham":"jambon","turkey":"dinde","chicken":"poulet",
  "beef":"boeuf","pork":"porc","lamb":"agneau","duck":"canard","egg":"oeuf","eggs":"oeufs",
  "milk":"lait","yogurt":"yaourt","cheese":"fromage","butter":"beurre","cream":"creme",
  "rice":"riz","pasta":"pates","noodles":"nouilles","bread":"pain","toast":"pain grille",
  "potato":"pomme de terre","tomato":"tomate","onion":"oignon","garlic":"ail","carrot":"carotte",
  "broccoli":"brocoli","cauliflower":"chou fleur","spinach":"epinards","lettuce":"laitue",
  "cucumber":"concombre","zucchini":"courgette","eggplant":"aubergine","corn":"mais",
  "peas":"petits pois","beans":"haricots","lentils":"lentilles","chickpeas":"pois chiches",
  "avocado":"avocat","banana":"banane","orange":"orange","apple":"pomme","pear":"poire",
  "strawberry":"fraise","blueberry":"myrtille","raspberry":"framboise","grapes":"raisins",
  "watermelon":"pasteque","melon":"melon","pineapple":"ananas","mango":"mangue",
  "peach":"peche","plum":"prune","lemon":"citron","lime":"citron vert",
  "almond":"amande","walnut":"noix","peanut":"cacahuete","cashew":"noix de cajou",
  "olive oil":"huile d olive","vegetable oil":"huile vegetale","honey":"miel","sugar":"sucre",
  "jam":"confiture","mayonnaise":"mayonnaise","ketchup":"ketchup","mustard":"moutarde",
  "coffee":"cafe","tea":"the","orange juice":"jus d orange","apple juice":"jus de pomme",
  "water":"eau","soda":"soda","smoothie":"smoothie","protein shake":"shake proteine",
  "soup":"soupe","salad":"salade","sandwich":"sandwich","curry":"curry","stew":"ragout",
  "grilled":"grille","roasted":"roti","baked":"cuit au four","boiled":"bouilli",
  "fried":"frit","steamed":"vapeur","raw":"cru","cooked":"cuit","plain":"nature"
};
const NORMALIZE = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const keys = Object.keys(PHRASES).sort((a,b)=>b.length-a.length);
export function frenchFoodName(name) {
  const source = NORMALIZE(name);
  if (!source) return String(name ?? "");
  if (PHRASES[source]) return PHRASES[source];
  let out = source;
  for (const key of keys) {
    if (!key.includes(" ")) continue;
    out = out.replace(new RegExp("(^| )"+key.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?= |$)","g"),(m,p)=>p+PHRASES[key]);
  }
  out = out.split(" ").map(word=>PHRASES[word] || word).join(" ");
  return out.charAt(0).toLocaleUpperCase("fr")+out.slice(1);
}
export function frenchFoodAliases(name) {
  const label = frenchFoodName(name);
  const aliases = new Set([label]);
  const normalized = NORMALIZE(name);
  if (PHRASES[normalized]) aliases.add(PHRASES[normalized]);
  const extra = {
    "french fries":["pommes frites","frites maison"],"potato chips":["chips aperitif","chips de pommes de terre"],
    "chicken breast":["escalope de poulet","filet de poulet"],"ground beef":["viande hachee","steak hache"],
    "plain rice":["riz blanc","riz cuit"],"oatmeal":["flocons d avoine","porridge"],
    "greek yogurt":["yaourt a la grecque"],"cottage cheese":["cottage","fromage cottage"],
    "sweet potato":["patate douce"],"bell pepper":["poivron rouge","poivron vert"],
    "green beans":["haricots verts"],"chickpeas":["pois chiches"],"eggplant":["aubergine"],
    "zucchini":["courgette"],"blueberry":["myrtille"],"strawberry":["fraises"],
    "salmon":["pave de saumon"],"tuna":["thon"],"shrimp":["crevettes"]
  };
  for (const alias of extra[normalized] || []) aliases.add(alias);
  return [...aliases];
}
