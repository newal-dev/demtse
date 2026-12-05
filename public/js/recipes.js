// The recipe site's content. Amharic first, English second.
// q = quantity for `serves` people (scaled on the page); null = "to taste".
// Steps with `min` get a cooking timer.

const U = {
  cup: { am: 'ኩባያ', en: 'cup' },
  cups: { am: 'ኩባያ', en: 'cups' },
  tbsp: { am: 'የሾርባ ማንኪያ', en: 'tbsp' },
  tsp: { am: 'የሻይ ማንኪያ', en: 'tsp' },
  clove: { am: 'ፍሬ', en: 'cloves' },
  g: { am: 'ግራም', en: 'g' },
  pc: { am: '', en: '' },
};

export const CATEGORIES = [
  { id: 'all', am: 'ሁሉም', en: 'All' },
  { id: 'fasting', am: 'የጾም', en: 'Fasting' },
  { id: 'meat', am: 'የፍስክ', en: 'With meat' },
  { id: 'breakfast', am: 'ቁርስ', en: 'Breakfast' },
];

export const RECIPES = [
  {
    id: 'shiro', cats: ['fasting'], minutes: 30, serves: 4,
    name: { am: 'ሽሮ ወጥ', en: 'Shiro wot' },
    blurb: { am: 'በሽሮ ዱቄት የሚሰራ ለስላሳ ወጥ። ፈጣንና ርካሽ።', en: 'A smooth wot made with shiro and berbere. Quick and cheap.' },
    ingredients: [
      { q: 2, u: 'pc', am: 'ቀይ ሽንኩርት (የተከተፈ)', en: 'red onions, chopped' },
      { q: 3, u: 'tbsp', am: 'ዘይት', en: 'oil' },
      { q: 3, u: 'clove', am: 'ነጭ ሽንኩርት (የተፈጨ)', en: 'garlic, crushed' },
      { q: 1, u: 'tsp', am: 'በርበሬ', en: 'berbere' },
      { q: 1, u: 'cup', am: 'ሽሮ', en: 'shiro powder' },
      { q: 3, u: 'cups', am: 'ውሃ', en: 'water' },
      { q: null, am: 'ጨው በልክ', en: 'Salt to taste' },
    ],
    steps: [
      { min: 5, am: 'ሽንኩርቱን ያለ ዘይት አቁላዪ።', en: 'Dry-cook the onion.' },
      { min: 2, am: 'ዘይት፣ ነጭ ሽንኩርትና በርበሬ ጨምረሽ አማስዪ።', en: 'Add oil, garlic and berbere; stir.' },
      { am: 'ውሃ ጨምሪ። ሲፈላ ሽሮውን ቀስ በቀስ እያማሰልሽ ጨምሪ።', en: 'Add water. When it boils, whisk in the shiro slowly.' },
      { min: 15, am: 'በትንሽ እሳት አብስዪ። ጨው ጨምረሽ በእንጀራ አቅርቢ።', en: 'Simmer on low heat. Add salt and serve with injera.' },
    ],
  },
  {
    id: 'misir', cats: ['fasting'], minutes: 45, serves: 4,
    name: { am: 'ምስር ወጥ', en: 'Misir wot' },
    blurb: { am: 'በበርበሬ የሚሰራ ቀይ ምስር። ለጾም ቀን ተወዳጅ።', en: 'Misir cooked in berbere, a fasting-day favourite.' },
    ingredients: [
      { q: 1.5, u: 'cups', am: 'ቀይ ምስር', en: 'red lentils' },
      { q: 2, u: 'pc', am: 'ቀይ ሽንኩርት (በደቃቁ የተከተፈ)', en: 'red onions, finely chopped' },
      { q: 4, u: 'tbsp', am: 'ዘይት', en: 'oil' },
      { q: 2, u: 'tbsp', am: 'በርበሬ', en: 'berbere' },
      { q: 3, u: 'clove', am: 'ነጭ ሽንኩርትና ትንሽ ዝንጅብል (የተፈጨ)', en: 'garlic and a little ginger, crushed' },
      { q: 4, u: 'cups', am: 'ውሃ', en: 'water' },
      { q: 1, u: 'tsp', am: 'ጨው', en: 'salt' },
    ],
    steps: [
      { am: 'ምስሩን ውሃው እስኪጠራ ድረስ አጥቢው።', en: 'Rinse the lentils until the water runs clear.' },
      { min: 8, am: 'ሽንኩርቱን ያለ ዘይት እያማሰልሽ አቁላዪ።', en: 'Dry-cook the onion, stirring.' },
      { min: 3, am: 'ዘይት፣ ነጭ ሽንኩርት፣ ዝንጅብልና በርበሬ ጨምረሽ አማስዪ። እንዳይያዝ ትንሽ ውሃ ጨምሪ።', en: 'Add oil, garlic, ginger and berbere; stir, adding a splash of water so it doesn’t catch.' },
      { min: 30, am: 'ምስሩንና ውሃውን ጨምረሽ እያማሰልሽ አብስዪ።', en: 'Add the lentils and water; simmer, stirring now and then.' },
      { am: 'ምስሩ ሲለሰልስና ወጡ ሲወፍር ጨው ጨምሪ። በእንጀራ አቅርቢ።', en: 'When soft and thick, add salt. Serve with injera.' },
    ],
    tip: { am: 'ለአልጫ በበርበሬ ፋንታ እርድ ተጠቀሚ።', en: 'For a mild alicha, use turmeric instead of berbere.' },
  },
  {
    id: 'atkilt', cats: ['fasting'], minutes: 35, serves: 4,
    name: { am: 'ጥቅል ጎመን', en: 'Tikil gomen' },
    aka: 'አትክልት ወጥ atkilt atikilt wot',
    blurb: { am: 'ድንች፣ ካሮትና ጎመን በእርድ።', en: 'Potato, carrot and tikil gomen with turmeric.' },
    ingredients: [
      { q: 3, u: 'pc', am: 'ድንች', en: 'potatoes' },
      { q: 2, u: 'pc', am: 'ካሮት', en: 'carrots' },
      { q: 0.5, u: 'pc', am: 'ጥቅል ጎመን', en: 'tikil gomen' },
      { q: 1, u: 'pc', am: 'ቀይ ሽንኩርት', en: 'red onion' },
      { q: 3, u: 'tbsp', am: 'ዘይት', en: 'oil' },
      { q: 1, u: 'tsp', am: 'እርድ', en: 'turmeric' },
      { q: null, am: 'ነጭ ሽንኩርት፣ ጨው በልክ', en: 'Garlic, salt to taste' },
    ],
    steps: [
      { am: 'ድንች፣ ካሮትና ጎመን ቆራርጪ።', en: 'Cut the potato, carrot and tikil gomen.' },
      { min: 5, am: 'ሽንኩርትን በዘይት አቁላዪ፣ ነጭ ሽንኩርትና እርድ ጨምሪ።', en: 'Fry the onion in oil; add garlic and turmeric.' },
      { min: 20, am: 'አትክልቱን ጨምረሽ ክደኚ፣ አብስዪ። ጨው ጨምሪ።', en: 'Add the vegetables, cover and cook. Add salt.' },
    ],
  },
  {
    id: 'gomen', cats: ['fasting'], minutes: 40, serves: 4,
    name: { am: 'ጎመን', en: 'Gomen' },
    blurb: { am: 'በነጭ ሽንኩርትና በቃሪያ የተሰራ ጎመን።', en: 'Gomen cooked with garlic and karya.' },
    ingredients: [
      { q: 1, u: 'pc', am: 'ጥቅል ጎመን (የታጠበ፣ የተከተፈ)', en: 'bunch gomen, washed and chopped' },
      { q: 1, u: 'pc', am: 'ቀይ ሽንኩርት', en: 'red onion' },
      { q: 3, u: 'clove', am: 'ነጭ ሽንኩርት', en: 'garlic' },
      { q: 2, u: 'pc', am: 'ቃሪያ', en: 'karya' },
      { q: 3, u: 'tbsp', am: 'ዘይት', en: 'oil' },
      { q: null, am: 'ጨው በልክ', en: 'Salt to taste' },
    ],
    steps: [
      { min: 10, am: 'ጎመኑን ቀቅለሽ ውሃውን አንጠፍጥፊ።', en: 'Boil the gomen, then drain.' },
      { min: 5, am: 'ሽንኩርትና ነጭ ሽንኩርትን በዘይት አቁላዪ።', en: 'Fry the onion and garlic in oil.' },
      { min: 15, am: 'ጎመኑንና ቃሪያውን ጨምረሽ አብስዪ። ጨው ጨምሪ።', en: 'Add the gomen and karya and cook. Add salt.' },
    ],
  },
  {
    id: 'doro', cats: ['meat'], minutes: 120, serves: 6,
    name: { am: 'ዶሮ ወጥ', en: 'Doro wot' },
    blurb: { am: 'የበዓል ዶሮ ወጥ ከእንቁላል ጋር።', en: 'The holiday doro wot, with eggs.' },
    ingredients: [
      { q: 1, u: 'pc', am: 'ዶሮ (በ12 ብልት የተበለተ)', en: 'chicken, cut into 12 pieces' },
      { q: 1, u: 'pc', am: 'ሎሚ', en: 'lemon' },
      { q: 4, u: 'pc', am: 'ቀይ ሽንኩርት (በደቃቁ የተከተፈ)', en: 'red onions, finely chopped' },
      { q: 0.5, u: 'cup', am: 'ንጥር ቅቤ', en: 'niter kibbeh' },
      { q: 3, u: 'tbsp', am: 'በርበሬ', en: 'berbere' },
      { q: 1, u: 'tbsp', am: 'ነጭ ሽንኩርትና ዝንጅብል (የተፈጨ)', en: 'garlic and ginger, crushed' },
      { q: 6, u: 'pc', am: 'የተቀቀለ እንቁላል', en: 'boiled eggs' },
      { q: null, am: 'ጨው በልክ', en: 'Salt to taste' },
    ],
    steps: [
      { min: 10, am: 'ዶሮውን በሎሚ ውሃ ዘፍዝፊው፣ ከዚያ አጥቢው።', en: 'Soak the chicken in lemon water, then rinse.' },
      { min: 20, am: 'ሽንኩርቱን ያለ ዘይት ቀስ ብለሽ እስኪለሰልስ አቁላዪ።', en: 'Dry-cook the onion slowly until soft.' },
      { min: 10, am: 'ቅቤ፣ በርበሬ፣ ነጭ ሽንኩርትና ዝንጅብል ጨምረሽ አማስዪ።', en: 'Add the niter kibbeh, berbere, garlic and ginger; stir.' },
      { min: 40, am: 'ዶሮውንና ትንሽ ውሃ ጨምረሽ አብስዪ።', en: 'Add the chicken and a little water; cook.' },
      { min: 10, am: 'እንቁላሉን ጨምሪ። ጨው ጨምረሽ አቅርቢ።', en: 'Add the eggs. Add salt and serve.' },
    ],
  },
  {
    id: 'tibs', cats: ['meat'], minutes: 25, serves: 4,
    name: { am: 'ጥብስ', en: 'Tibs' },
    blurb: { am: 'በቅቤና በቃሪያ የተጠበሰ ሥጋ።', en: 'Beef fried with niter kibbeh and karya.' },
    ingredients: [
      { q: 500, u: 'g', am: 'የበሬ ሥጋ (የተከተፈ)', en: 'beef, cubed' },
      { q: 1, u: 'pc', am: 'ቀይ ሽንኩርት', en: 'red onion' },
      { q: 2, u: 'pc', am: 'ቃሪያ', en: 'karya' },
      { q: 1, u: 'pc', am: 'ቲማቲም', en: 'tomato' },
      { q: 2, u: 'tbsp', am: 'ንጥር ቅቤ ወይም ዘይት', en: 'niter kibbeh or oil' },
      { q: null, am: 'የጥብስ ቅጠል (ሮዝመሪ)፣ ጨው', en: 'Rosemary, salt' },
    ],
    steps: [
      { min: 5, am: 'ምጣዱን በደንብ አግለሽ ሥጋውን ጥበሺ።', en: 'Heat the pan well and sear the meat.' },
      { min: 5, am: 'ሽንኩርት፣ ቃሪያና ቲማቲም ጨምሪ።', en: 'Add the onion, karya and tomato.' },
      { min: 3, am: 'ቅቤና የጥብስ ቅጠል ጨምሪ። ጨው ጨምረሽ አቅርቢ።', en: 'Add the niter kibbeh and rosemary. Salt and serve.' },
    ],
  },
  {
    id: 'firfir', cats: ['breakfast'], minutes: 20, serves: 2,
    name: { am: 'ፍርፍር', en: 'Firfir' },
    blurb: { am: 'ከትናንት እንጀራ የሚሰራ ፈጣን ቁርስ።', en: 'A quick breakfast made from yesterday’s injera.' },
    ingredients: [
      { q: 2, u: 'pc', am: 'እንጀራ (የተቆራረሰ)', en: 'injera, torn' },
      { q: 1, u: 'pc', am: 'ቀይ ሽንኩርት', en: 'red onion' },
      { q: 2, u: 'tbsp', am: 'ዘይት', en: 'oil' },
      { q: 1, u: 'tsp', am: 'በርበሬ', en: 'berbere' },
      { q: 0.5, u: 'cup', am: 'ውሃ', en: 'water' },
      { q: null, am: 'ጨው በልክ', en: 'Salt to taste' },
    ],
    steps: [
      { min: 5, am: 'ሽንኩርቱን በዘይት አቁላዪ።', en: 'Fry the onion in oil.' },
      { min: 3, am: 'በርበሬና ውሃ ጨምረሽ አፍይው።', en: 'Add berbere and water; bring to a simmer.' },
      { min: 2, am: 'እንጀራውን ጨምረሽ አማስዪ። ትኩሱን አቅርቢ።', en: 'Stir in the injera. Serve hot.' },
    ],
  },
  {
    id: 'genfo', cats: ['breakfast'], minutes: 25, serves: 4,
    name: { am: 'ገንፎ', en: 'Genfo' },
    blurb: { am: 'የገብስ ገንፎ በቅቤና በበርበሬ።', en: 'Genfo with niter kibbeh and berbere.' },
    ingredients: [
      { q: 1, u: 'cup', am: 'የገብስ ዱቄት', en: 'barley flour' },
      { q: 3, u: 'cups', am: 'ውሃ', en: 'water' },
      { q: 1, u: 'tsp', am: 'ጨው', en: 'salt' },
      { q: 3, u: 'tbsp', am: 'ንጥር ቅቤ', en: 'niter kibbeh' },
      { q: 1, u: 'tsp', am: 'በርበሬ', en: 'berbere' },
    ],
    steps: [
      { am: 'ውሃውን ከጨው ጋር አፍይው።', en: 'Bring the salted water to the boil.' },
      { min: 15, am: 'ዱቄቱን ቀስ በቀስ እየጨመርሽ በእንጨት ማማሰያ ጠንከር ብለሽ አማስዪ።', en: 'Add the flour little by little, stirring hard with a wooden spoon.' },
      { am: 'በሳህን አድርገሽ መሃሉን ቆፍሪ፣ ቅቤና በርበሬ ሙዪበት።', en: 'Shape it in a bowl, make a hole in the middle and fill it with niter kibbeh and berbere.' },
    ],
  },
];

/** Write a quantity the way cooks do: ½, 1½, 2¼ … */
export function formatQty(q) {
  if (q == null) return '';
  if (q >= 50) return String(Math.round(q / 10) * 10);
  const whole = Math.floor(q + 1e-9);
  const frac = q - whole;
  const parts = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
  let best = parts[0];
  for (const p of parts) if (Math.abs(frac - p[0]) < Math.abs(frac - best[0])) best = p;
  const w = best[0] === 1 ? whole + 1 : whole;
  return `${w > 0 ? w : ''}${best[1]}` || '¼';
}

export function unitLabel(u, lang) {
  return u ? (U[u]?.[lang] ?? '') : '';
}
