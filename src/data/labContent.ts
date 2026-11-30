import type {
  AchievementDef,
  DecoderMission,
  KnowledgeCard,
  QuizQuestion,
  SnackCollection,
} from '../types/lab';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    pack: 'ingredients',
    prompt: 'On packaged foods, how are ingredients always ordered on the label?',
    options: [
      'Alphabetical order from A to Z',
      'From heaviest weight to lightest weight',
      'By calorie count from lowest to highest',
      'By price of the ingredient',
    ],
    correctIndex: 1,
    explanation:
      'Ingredients are listed in descending order by weight at the time of mixing—so the first 2–3 items make up most of the snack.',
  },
  {
    id: 'q2',
    pack: 'ingredients',
    prompt: 'Why is Sunflower Lecithin often added to chocolate or matcha biscuit coatings?',
    relatedProductId: 'zenith-matcha-sticks',
    options: [
      'To add artificial neon green colour',
      'To replace all wheat flour in the biscuit',
      'To act as an emulsifier that blends oils smoothly',
      'To double the caffeine content',
    ],
    correctIndex: 2,
    explanation:
      'Sunflower lecithin is a plant-derived emulsifier that keeps fats and dry cocoa/tea solids blended smoothly without separating.',
  },
  {
    id: 'q3',
    pack: 'labels',
    prompt: 'Why is checking the "Per 100g / 100ml" column helpful when comparing two snacks?',
    options: [
      'Because every package weighs exactly 100g',
      'Because serving sizes vary wildly between brands',
      'Because it excludes sugar from the total',
      'Because per-serving numbers are always rounded to zero',
    ],
    correctIndex: 1,
    explanation:
      'One chip bag might list a 28g serving while another lists 45g. Comparing per 100g puts both products on an equal scale.',
  },
  {
    id: 'q4',
    pack: 'labels',
    prompt: 'In our sample catalog, which savoury snack has less than half the salt of Kettle Cult Potato Chips (1.55g/100g)?',
    relatedProductId: 'cloud-pop-lentil-crisps',
    options: [
      'PixelCrunch Sharp Cheddar Puffs (1.92g/100g)',
      'CloudPop Roasted Sea Salt Lentil Crisps (0.72g/100g)',
      'Both have the exact same salt level',
      'Neither contains any salt',
    ],
    correctIndex: 1,
    explanation:
      'In the sample catalog, air-popped CloudPop Lentil Crisps list 0.72g salt per 100g compared with 1.55g for Kettle Cult Potato Chips.',
  },
  {
    id: 'q5',
    pack: 'showdown',
    prompt: 'Compare a 330ml can of sample Yuzu Spark Soda (2.8g sugar/100ml) vs CyberPeach Fizz (10.8g/100ml). Roughly how much total sugar is in one CyberPeach can?',
    relatedProductId: 'neon-peach-energy',
    options: [
      'About 9g per can',
      'About 15g per can',
      'About 35.6g per can',
      'About 70g per can',
    ],
    correctIndex: 2,
    explanation:
      'Multiply 10.8g per 100ml by 3.3 (for a 330ml can) to get 35.6g sugar—compared to 9.2g in a full can of sample Yuzu Spark Soda.',
  },
  {
    id: 'q6',
    pack: 'ingredients',
    prompt: 'What gives PixelCrunch Cheddar Puffs their warm orange hue in our sample label?',
    relatedProductId: 'pixel-cheddar-puffs',
    options: [
      'Synthetic Yellow #6 dye',
      'Paprika extract (a plant pigment)',
      'Caramelized cane sugar',
      'Crushed saffron threads',
    ],
    correctIndex: 1,
    explanation:
      'Paprika extract is derived from dried red peppers and is commonly used as a natural orange-red food colouring.',
  },
  {
    id: 'q7',
    pack: 'labels',
    prompt: 'Approximately how do you convert grams of Sodium to grams of Salt on a food label?',
    options: [
      'Divide sodium by 2',
      'Multiply sodium by 2.5',
      'Add 10 grams to sodium',
      'Sodium and salt are identical weights',
    ],
    correctIndex: 1,
    explanation:
      'Table salt is sodium chloride (NaCl). Multiplying sodium by ~2.5 gives the approximate equivalent salt weight.',
  },
  {
    id: 'q8',
    pack: 'showdown',
    prompt: 'In our sample catalog, which sweet snack delivers the highest dietary fibre per 100g?',
    relatedProductId: 'mint-cacao-bites',
    options: [
      'HoloChoc Hazelnut Wafers (2.4g)',
      'Zenith Matcha Biscuit Sticks (2.1g)',
      'ChromeCacao Dark Mint Oat Squares (10.2g)',
      'Berry Bliss Greek Yogurt (1.8g)',
    ],
    correctIndex: 2,
    explanation:
      'Sample ChromeCacao Dark Mint Oat Squares combine wholegrain oat flour and chicory root fibre for 10.2g fibre per 100g.',
  },
  {
    id: 'q9',
    pack: 'ingredients',
    prompt: 'Why does plain unsweetened yogurt or Skyr still show ~4g of sugar per 100g on its label?',
    relatedProductId: 'skyr-vanilla-cup',
    options: [
      'Hidden high-fructose corn syrup',
      'Naturally occurring milk sugar (lactose)',
      'Added vanilla extract crystals',
      'Lab printing error',
    ],
    correctIndex: 1,
    explanation:
      'Dairy naturally contains lactose, which counts toward the "Total Sugars" line even when zero refined sugar is added.',
  },
  {
    id: 'q10',
    pack: 'showdown',
    prompt: 'Which ingredient listed first on sample HoloChoc Hazelnut Wafers signals it is an energy-dense sweet treat?',
    relatedProductId: 'choco-fudge-wafer',
    options: [
      'Roasted Hazelnuts',
      'Wheat Flour',
      'Sugar',
      'Skimmed Milk Powder',
    ],
    correctIndex: 2,
    explanation:
      'Sugar appears #1 on the sample HoloChoc ingredient list (36.5g per 100g), making it the largest single component by weight.',
  },
];

export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 'kc-1',
    category: 'Label Math',
    title: 'The Per-100g Superpower',
    fact: 'Serving sizes are set by manufacturers and vary from 25g to 60g. Comparing the Per 100g column lets you judge sugar, salt, and protein like a lab scientist.',
    tip: 'Always check if a snack bag holds 1 serving or 3+ servings before reading calories.',
    accent: 'lavender',
    sampleProductId: 'kettle-cult-sea-salt',
    statHighlight: '100g = Fair Scale',
  },
  {
    id: 'kc-2',
    category: 'Ingredient Order',
    title: 'The First Three Rule',
    fact: 'Food labels list ingredients in order of weight. The first three items typically account for the majority of what you are eating.',
    tip: 'If sugar or syrup shows up in slot #1 or #2, expect a sweeter snack profile.',
    accent: 'pink',
    sampleProductId: 'choco-fudge-wafer',
    statHighlight: 'Top 3 = Main Mix',
  },
  {
    id: 'kc-3',
    category: 'Hidden Liquids',
    title: 'Can Size Multiplies Sugar',
    fact: 'A beverage listing 10.8g sugar per 100ml sounds small until you multiply by 3.3 for a 330ml can—jumping to 35.6g total sugar.',
    tip: 'Compare sparkling citrus sodas with real juice + fibre against full-sugar fizz.',
    accent: 'ice',
    sampleProductId: 'yuzu-spark-soda',
    statHighlight: '330ml = 3.3× Per 100ml',
  },
  {
    id: 'kc-4',
    category: 'Food Science',
    title: 'What Is Sunflower Lecithin?',
    fact: 'Despite its sci-fi name, lecithin is simply a natural plant fat from sunflower seeds that keeps oils and water from separating in smooth glazes.',
    tip: 'Scary-sounding chemical names are often everyday kitchen helpers like Vitamin C (ascorbic acid).',
    accent: 'silver',
    sampleProductId: 'zenith-matcha-sticks',
    statHighlight: 'Plant Emulsifier',
  },
  {
    id: 'kc-5',
    category: 'Salt vs Sodium',
    title: 'The ×2.5 Salt Conversion',
    fact: 'Some regions print "Sodium" in milligrams while others print "Salt" in grams. Multiply sodium by 2.5 to estimate total table salt.',
    tip: 'Air-popped legume crisps often deliver half the salt of deep-fried potato chips.',
    accent: 'lavender',
    sampleProductId: 'cloud-pop-lentil-crisps',
    statHighlight: 'Salt ≈ Sodium × 2.5',
  },
  {
    id: 'kc-6',
    category: 'Dairy Basics',
    title: 'Lactose Counts As Sugar',
    fact: 'Even plain Skyr or Greek yogurt lists around 4g sugar per 100g because milk naturally contains lactose—distinct from added cane sugar.',
    tip: 'Check the ingredient list to tell whether sugar comes from milk/fruit or added syrups.',
    accent: 'ice',
    sampleProductId: 'skyr-vanilla-cup',
    statHighlight: '4.1g Natural Lactose',
  },
  {
    id: 'kc-7',
    category: 'Fibre Boost',
    title: 'Chicory Root & Whole Oats',
    fact: 'Modern snack bars use chicory root fibre and wholegrain oats to hold crunch together with far less syrup and 4× more dietary fibre.',
    tip: 'Look for snacks offering 6g+ fibre per 100g for longer-lasting crunch.',
    accent: 'pink',
    sampleProductId: 'berry-crunch-oat-bar',
    statHighlight: '8.6g Fibre / 100g',
  },
  {
    id: 'kc-8',
    category: 'Natural Colour',
    title: 'Freeze-Dried Fruit & Paprika',
    fact: 'Freeze-drying removes water from real raspberries at sub-zero temperatures, locking in bright colour and tart flavour without synthetic dyes.',
    tip: 'Paprika extract, matcha powder, and beta-carotene are common plant-derived colours.',
    accent: 'silver',
    sampleProductId: 'pixel-cheddar-puffs',
    statHighlight: 'Plant Pigments',
  },
];

export const DECODER_MISSIONS: DecoderMission[] = [
  {
    id: 'dec-matcha',
    productId: 'zenith-matcha-sticks',
    title: 'Mission 01: Matcha Biscuit Box',
    tasks: [
      {
        field: 'serving',
        prompt: 'Tap the Serving Size line on this sample label.',
        feedback: 'Spot on! One full sample box is 45g, less than half of the 100g reference column.',
      },
      {
        field: 'sugar',
        prompt: 'Locate the Sugar value per 100g.',
        feedback: 'Nice catch! At 28.4g per 100g (12.8g per 45g box), sugar is a major part of the matcha glaze.',
      },
      {
        field: 'salt',
        prompt: 'Find the Salt content on the label.',
        feedback: 'Decoded! Sweet biscuits are often low in salt—just 0.48g per 100g here.',
      },
      {
        field: 'allergen',
        prompt: 'Tap the Allergen Warning inside the ingredients box.',
        feedback: 'Mission complete! Always scan bold allergen lines—this sample contains Wheat and Milk.',
      },
    ],
  },
  {
    id: 'dec-chips',
    productId: 'kettle-cult-sea-salt',
    title: 'Mission 02: Kettle Chips Pouch',
    tasks: [
      {
        field: 'calories',
        prompt: 'Tap the Energy / Calories line per 100g.',
        feedback: 'Locked in! Oil-cooked potato chips are energy-dense at 528 kcal per 100g.',
      },
      {
        field: 'fat',
        prompt: 'Find the Total Fat content per 100g.',
        feedback: 'Correct! Kettle-cooked sample chips list 31.2g total fat per 100g (3.4g saturated).',
      },
      {
        field: 'salt',
        prompt: 'Tap the Salt row to check seasoning intensity.',
        feedback: 'Great eye! 1.55g salt per 100g makes this a higher-salt savoury snack.',
      },
      {
        field: 'fibre',
        prompt: 'Locate the Dietary Fibre figure.',
        feedback: 'Mission complete! Skin-on potatoes keep 4.5g dietary fibre per 100g.',
      },
    ],
  },
  {
    id: 'dec-skyr',
    productId: 'skyr-vanilla-cup',
    title: 'Mission 03: FrostSkyr Cultured Cup',
    tasks: [
      {
        field: 'protein',
        prompt: 'Tap the Protein line on this Nordic-style cup.',
        feedback: 'Boom! Strained cultured milk packs 11.4g protein per 100g (17.1g per 150g pot).',
      },
      {
        field: 'sugar',
        prompt: 'Locate the Sugar line.',
        feedback: 'Correct! 4.1g per 100g comes from natural milk lactose without heavy syrup.',
      },
      {
        field: 'fat',
        prompt: 'Tap the Total Fat value.',
        feedback: 'Decoded! Skimmed cultured Skyr stays ultra-light at 0.4g fat per 100g.',
      },
      {
        field: 'allergen',
        prompt: 'Find the Allergen disclosure at the bottom.',
        feedback: 'Mission complete! Milk is clearly flagged while the cup stays gluten-free and nut-free.',
      },
    ],
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-scan',
    title: 'Optical Lock-On',
    description: 'Scan or inspect your first snack in the Digital Food Lab.',
    xpReward: 50,
    stickerTheme: 'ice',
    iconKind: 'scan',
  },
  {
    id: 'quiz-rookie',
    title: 'Quiz Arcade Challenger',
    description: 'Finish a round in the Food Quiz Arcade.',
    xpReward: 100,
    stickerTheme: 'pink',
    iconKind: 'quiz',
  },
  {
    id: 'card-swiper',
    title: 'Fact Deck Explorer',
    description: 'Swipe through at least 5 Food Knowledge Cards.',
    xpReward: 80,
    stickerTheme: 'lavender',
    iconKind: 'cards',
  },
  {
    id: 'mystery-sleuth',
    title: 'Mystery Cracker',
    description: 'Correctly solve a Mystery Product Challenge.',
    xpReward: 120,
    stickerTheme: 'chrome',
    iconKind: 'mystery',
  },
  {
    id: 'label-decoder',
    title: 'Label Decoder Pro',
    description: 'Complete a Food Label Decoder mission with 100% accuracy.',
    xpReward: 120,
    stickerTheme: 'ice',
    iconKind: 'decoder',
  },
  {
    id: 'collector-curator',
    title: 'Vault Curator',
    description: 'Organise 4 or more snacks across your Product Collection Gallery.',
    xpReward: 90,
    stickerTheme: 'pink',
    iconKind: 'gallery',
  },
  {
    id: 'streak-spark',
    title: '3-Day Lab Streak',
    description: 'Keep your food-learning streak alive across 3 active challenges.',
    xpReward: 150,
    stickerTheme: 'lavender',
    iconKind: 'streak',
  },
  {
    id: 'lab-scientist',
    title: 'Y2K Food Scientist',
    description: 'Earn 400+ total Lab XP across arcade games and scans.',
    xpReward: 200,
    stickerTheme: 'chrome',
    iconKind: 'master',
  },
];

export const INITIAL_COLLECTIONS: SnackCollection[] = [
  {
    id: 'col-ice-box',
    name: 'Low-Sugar Ice Box',
    description: 'Crisp drinks and dairy cups keeping sugar light.',
    theme: 'ice',
    productIds: ['yuzu-spark-soda', 'skyr-vanilla-cup'],
  },
  {
    id: 'col-sweet-cyber',
    name: 'Sweet Cyber Treats',
    description: 'Matcha sticks, cacao mint bites, and raspberry bars.',
    theme: 'pink',
    productIds: ['zenith-matcha-sticks', 'berry-crunch-oat-bar', 'mint-cacao-bites'],
  },
  {
    id: 'col-study-crunch',
    name: 'Study Crunch Vault',
    description: 'Savoury potato chips, air-popped lentils, and cold brew.',
    theme: 'lavender',
    productIds: ['kettle-cult-sea-salt', 'cloud-pop-lentil-crisps', 'oatcraft-cold-brew'],
  },
];
