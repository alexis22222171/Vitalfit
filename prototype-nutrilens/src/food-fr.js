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
 "french toast":"pain perdu","steamed broccoli":"brocoli vapeur","refried beans":"haricots frits en puree",
 "fish and chips":"poisson pane et frites","fish sticks":"batonnets de poisson",
 "chicken breast":"blanc de poulet","chicken thigh":"cuisse de poulet",
 "ground beef":"boeuf hache","roast beef":"rosbif","pork chop":"cote de porc",
 "tuna salad":"salade de thon","egg salad":"salade aux oeufs","potato salad":"salade de pommes de terre",
 "fruit salad":"salade de fruits","vegetable soup":"soupe de legumes","chicken soup":"soupe au poulet",
 "tomato sauce":"sauce tomate","soy milk":"lait de soja","almond milk":"lait d amande",
 "oatmeal":"porridge","whole wheat bread":"pain complet","plain yogurt":"yaourt nature",
 "greek yogurt":"yaourt grec","blue cheese":"fromage bleu","macaroni and cheese":"macaronis au fromage",
 "baked potato":"pomme de terre au four","sweet potato":"patate douce","green beans":"haricots verts",
 "brussels sprouts":"choux de bruxelles","bell pepper":"poivron","mushroom":"champignon","mushrooms":"champignons",
 "avocado toast":"tartine a l avocat","chocolate chip cookie":"cookie aux pepites de chocolat",
 "pancake":"crepe epaisse","waffle":"gaufre","donut":"beignet","doughnut":"beignet",
 "lasagna":"lasagnes","spaghetti":"spaghettis","hamburger":"hamburger","cheeseburger":"cheeseburger",
 "hot dog":"hot dog","sushi":"sushis","sashimi":"sashimi","tuna tartare":"tartare de thon",
 "shrimp":"crevette","salmon":"saumon","cod":"cabillaud","tilapia":"tilapia","lobster":"homard",
 "crab":"crabe","scallop":"coquille saint jacques","bacon":"bacon","sausage":"saucisse",
 "ham":"jambon","turkey":"dinde","chicken":"poulet","beef":"boeuf","pork":"porc","lamb":"agneau",
 "duck":"canard","egg":"oeuf","eggs":"oeufs","milk":"lait","yogurt":"yaourt","cheese":"fromage",
 "butter":"beurre","cream":"creme","rice":"riz","pasta":"pates","noodles":"nouilles","bread":"pain",
 "toast":"pain grille","potato":"pomme de terre","tomato":"tomate","onion":"oignon","garlic":"ail",
 "carrot":"carotte","broccoli":"brocoli","cauliflower":"chou fleur","spinach":"epinards",
 "lettuce":"laitue","cucumber":"concombre","zucchini":"courgette","eggplant":"aubergine","corn":"mais",
 "peas":"petits pois","beans":"haricots","lentils":"lentilles","chickpeas":"pois chiches",
 "avocado":"avocat","banana":"banane","orange":"orange","apple":"pomme","pear":"poire",
 "strawberry":"fraise","blueberry":"myrtille","raspberry":"framboise","grapes":"raisins",
 "watermelon":"pasteque","melon":"melon","pineapple":"ananas","mango":"mangue","peach":"peche",
 "plum":"prune","lemon":"citron","lime":"citron vert","almond":"amande","walnut":"noix",
 "peanut":"cacahuete","cashew":"noix de cajou","olive oil":"huile d olive","vegetable oil":"huile vegetale",
 "honey":"miel","sugar":"sucre","jam":"confiture","mayonnaise":"mayonnaise","ketchup":"ketchup",
 "mustard":"moutarde","coffee":"cafe","tea":"the","orange juice":"jus d orange","apple juice":"jus de pomme",
 "water":"eau","soda":"soda","smoothie":"smoothie","protein shake":"shake proteine",
 "soup":"soupe","salad":"salade","sandwich":"sandwich","curry":"curry","stew":"ragout",
 "grilled":"grille","roasted":"roti","baked":"cuit au four","boiled":"bouilli","fried":"frit",
 "steamed":"vapeur","raw":"cru","cooked":"cuit","plain":"nature"
};
// Vocabulaire français courant : plats, produits laitiers, viandes, poissons,
 // féculents, fruits, légumes et préparations du quotidien.
Object.assign(PHRASES, {
 "french onion soup":"soupe à l’oignon","pumpkin soup":"velouté de potiron","leek soup":"soupe de poireaux",
 "mushroom soup":"soupe aux champignons","lentil soup":"soupe de lentilles","pea soup":"soupe de pois cassés",
 "vegetable stew":"ragoût de légumes","beef stew":"bœuf bourguignon","chicken stew":"fricassée de poulet",
 "roast chicken":"poulet rôti","grilled chicken":"poulet grillé","fried chicken":"poulet frit",
 "turkey breast":"blanc de dinde","turkey leg":"cuisse de dinde","pork tenderloin":"filet mignon de porc",
 "pork belly":"poitrine de porc","pork ribs":"travers de porc","beef steak":"steak de bœuf",
 "ground turkey":"dinde hachée","veal":"veau","veal cutlet":"escalope de veau","liver":"foie",
 "lamb chop":"côtelette d’agneau","duck breast":"magret de canard","duck confit":"confit de canard",
 "smoked salmon":"saumon fumé","canned tuna":"thon en boîte","tuna steak":"pavé de thon",
 "grilled salmon":"saumon grillé","baked salmon":"saumon au four","white fish":"poisson blanc",
 "hake":"merlu","pollock":"lieu noir","sardine":"sardine","sardines":"sardines",
 "mackerel":"maquereau","trout":"truite","sea bass":"bar","sea bream":"dorade",
 "mussels":"moules","oyster":"huître","oysters":"huîtres","octopus":"poulpe","squid":"calamar",
 "crayfish":"écrevisse","fish fillet":"filet de poisson",
 "omelette":"omelette","poached egg":"œuf poché","egg white":"blanc d’œuf","egg yolk":"jaune d’œuf",
 "quiche lorraine":"quiche lorraine","vegetable quiche":"quiche aux légumes","pizza margherita":"pizza margherita",
 "pasta carbonara":"pâtes carbonara","pasta bolognese":"pâtes à la bolognaise","pesto pasta":"pâtes au pesto",
 "couscous":"couscous","paella":"paëlla","risotto":"risotto","potato gratin":"gratin dauphinois",
 "vegetable gratin":"gratin de légumes","ratatouille":"ratatouille","shepherds pie":"hachis parmentier",
 "crepe":"crêpe","buckwheat pancake":"galette de sarrasin","french baguette":"baguette",
 "wholemeal bread":"pain complet","sourdough bread":"pain au levain","bagel":"bagel",
 "pita bread":"pain pita","tortilla":"galette de blé","couscous grains":"semoule de couscous",
 "bulgur":"boulgour","quinoa":"quinoa","barley":"orge","oats":"flocons d’avoine",
 "cooked pasta":"pâtes cuites","whole wheat pasta":"pâtes complètes","potato puree":"purée de pommes de terre",
 "french beans":"haricots verts","kidney beans":"haricots rouges","white beans":"haricots blancs",
 "black beans":"haricots noirs","split peas":"pois cassés","green peas":"petits pois",
 "red lentils":"lentilles corail","green lentils":"lentilles vertes","brown lentils":"lentilles brunes",
 "tofu":"tofu","tempeh":"tempeh","seitan":"seitan",
 "plain fromage blanc":"fromage blanc nature","fromage blanc":"fromage blanc","skyr":"skyr",
 "quark":"fromage frais","ricotta":"ricotta","mozzarella":"mozzarella","parmesan":"parmesan",
 "emmental":"emmental","goat cheese":"fromage de chèvre","feta cheese":"feta","brie":"brie",
 "camembert":"camembert","comte cheese":"comté","cheddar":"cheddar","plain kefir":"kéfir nature",
 "buttermilk":"lait ribot","sour cream":"crème fraîche épaisse","whipped cream":"crème chantilly",
 "semi skimmed milk":"lait demi-écrémé","skimmed milk":"lait écrémé","whole milk":"lait entier",
 "plain fromage frais":"fromage frais nature","rice pudding":"riz au lait","custard":"crème anglaise",
 "pear":"poire","raspberries":"framboises","blackberries":"mûres","redcurrant":"groseille",
 "kiwi":"kiwi","grapefruit":"pamplemousse","apricot":"abricot","nectarine":"nectarine",
 "coconut":"noix de coco","fig":"figue","figs":"figues","date":"datte","dates":"dattes",
 "cooked apple":"pomme cuite","applesauce":"compote de pommes","prune juice":"jus de pruneau",
 "green cabbage":"chou vert","red cabbage":"chou rouge","kale":"chou kale","fennel":"fenouil",
 "celery":"céleri","celeriac":"céleri-rave","beetroot":"betterave","radish":"radis",
 "asparagus":"asperges","artichoke":"artichaut","pumpkin":"potiron","butternut squash":"courge butternut",
 "sweetcorn":"maïs doux","green pepper":"poivron vert","red pepper":"poivron rouge",
 "shallot":"échalote","leek":"poireau","green olive":"olive verte","black olive":"olive noire",
 "mixed vegetables":"mélange de légumes","mixed green salad":"salade composée",
 "olive":"olive","olives":"olives","pickles":"cornichons","sauerkraut":"choucroute",
 "french dressing":"vinaigrette","vinaigrette":"vinaigrette","balsamic vinegar":"vinaigre balsamique",
 "rapeseed oil":"huile de colza","sunflower oil":"huile de tournesol",
 "hazelnut":"noisette","hazelnuts":"noisettes","pistachio":"pistache","pistachios":"pistaches",
 "pecan":"noix de pécan","pumpkin seeds":"graines de courge","sunflower seeds":"graines de tournesol",
 "chia seeds":"graines de chia","flax seeds":"graines de lin",
 "dark chocolate":"chocolat noir","milk chocolate":"chocolat au lait","cocoa powder":"cacao en poudre",
 "maple syrup":"sirop d’érable","peanut butter":"beurre de cacahuète","almond butter":"purée d’amandes",
 "apricot jam":"confiture d’abricot","strawberry jam":"confiture de fraises",
 "plain popcorn":"pop-corn nature","rice cake":"galette de riz","granola":"muesli croustillant",
 "muesli":"muesli","corn flakes":"pétales de maïs","cereal bar":"barre de céréales",
 "vanilla yogurt":"yaourt à la vanille","fruit yogurt":"yaourt aux fruits","chocolate mousse":"mousse au chocolat",
 "fruit compote":"compote de fruits","apple tart":"tarte aux pommes","lemon tart":"tarte au citron",
 "clafoutis":"clafoutis","madeleine":"madeleine","croissant":"croissant","pain au chocolat":"pain au chocolat",
 "brioche":"brioche","pound cake":"quatre-quarts","brownie":"brownie","sponge cake":"génoise",
 "sorbet":"sorbet","frozen yogurt":"yaourt glacé","rice cake pudding":"gâteau de riz",
 "orange squash":"sirop à l’orange","lemonade":"limonade","sparkling water":"eau gazeuse",
 "mineral water":"eau minérale","herbal tea":"tisane","espresso":"expresso",
 "black coffee":"café noir","cappuccino":"cappuccino","latte":"café latte",
 "tomato juice":"jus de tomate","grape juice":"jus de raisin","cranberry juice":"jus de cranberry"
});
const NORMALIZE = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const keys = Object.keys(PHRASES).sort((a,b)=>b.length-a.length);
export function frenchFoodName(name) {
 const source=NORMALIZE(name);
 if(!source)return String(name ?? "");
 if(PHRASES[source])return PHRASES[source].charAt(0).toLocaleUpperCase("fr")+PHRASES[source].slice(1);
 let out=source;
 for(const key of keys){
  if(!key.includes(" "))continue;
  const escaped=key.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  out=out.replace(new RegExp("(^| )"+escaped+"(?= |$)","g"),(match,prefix)=>prefix+PHRASES[key]);
 }
 out=out.split(" ").map(word=>PHRASES[word]||word).join(" ");
 return out.charAt(0).toLocaleUpperCase("fr")+out.slice(1);
}
export function frenchFoodAliases(name) {
 const label=frenchFoodName(name), normalized=NORMALIZE(name), aliases=new Set([label, String(name ?? "")]);
 if(PHRASES[normalized])aliases.add(PHRASES[normalized]);
 const extra={
  "french fries":["pommes frites","frites maison"],"potato chips":["chips aperitif","chips de pommes de terre"],
  "chicken breast":["escalope de poulet","filet de poulet"],"ground beef":["viande hachee","steak hache"],
  "plain rice":["riz blanc","riz cuit"],"oatmeal":["flocons d avoine","porridge"],
  "greek yogurt":["yaourt a la grecque"],"sweet potato":["patate douce"],"bell pepper":["poivron rouge","poivron vert"],
  "green beans":["haricots verts"],"chickpeas":["pois chiches"],"eggplant":["aubergine"],
  "zucchini":["courgette"],"blueberry":["myrtille"],"strawberry":["fraises"],
  "salmon":["pave de saumon"],"tuna":["thon"],"shrimp":["crevettes"]
 };
 for(const alias of extra[normalized]||[])aliases.add(alias);
 return [...aliases];
}
