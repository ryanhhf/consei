export type BottleSilhouette = "pillow" | "square" | "wide" | "tall" | "cylinder";
export type CapStyle =
  | "walnut-sphere"
  | "ivory-cube"
  | "travertine-block"
  | "obsidian-prism"
  | "ebony-cylinder";

export type CampaignCategory = "ALL" | "ATELIER" | "CAMPAIGN" | "NIGHT" | "SKIN";

export interface LocalizedText {
  en: string;
  fr: string;
}

export interface FragranceNoteGroup {
  top: string[];
  heart: string[];
  base: string[];
}

export interface Fragrance {
  id: string;
  slug: string;
  number: string; // e.g. "08"
  name: string;
  titleLine1: string;
  titleLine2: string;
  family: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  story: LocalizedText[];
  concentration: string;
  price50ml: number;
  price100ml: number;
  silhouette: BottleSilhouette;
  capStyle: CapStyle;
  liquidColor: string;
  labelBg: string;
  labelText: string;
  moodBg: string;
  moodSeal: string;
  moodAccent: string;
  notes: {
    en: FragranceNoteGroup;
    fr: FragranceNoteGroup;
  };
  tunnelWords: string[];
}

export interface CampaignPhoto {
  id: string;
  number: string;
  title: LocalizedText;
  category: Exclude<CampaignCategory, "ALL">;
  image: string;
  fragranceSlug?: string;
}

export const FRAGRANCES: Fragrance[] = [
  {
    id: "01",
    slug: "oud-fume",
    number: "01",
    name: "Oud Fumé",
    titleLine1: "OUD",
    titleLine2: "Fumé",
    family: { en: "WOODY — RESINOUS", fr: "BOISÉ — RÉSINEUX" },
    tagline: {
      en: "Embers beneath wet cedar.",
      fr: "Braises sous le cèdre humide.",
    },
    description: {
      en: "Charred heartwood steeped in labdanum resin, smoked vetiver and cold incense.",
      fr: "Bois de cœur calciné infusé de labdanum, vétiver fumé et encens froid.",
    },
    story: [
      {
        en: "Harvested after autumn rain, the resinous bark rests in clay amphorae until smoke turns into velvet.",
        fr: "Récoltée après les pluies d'automne, l'écorce résineuse repose en amphore jusqu'à devenir velours.",
      },
      {
        en: "Dry cedar sparks give way to warm labdanum and a long mineral trail on skin.",
        fr: "Les éclats de cèdre sec cèdent au labdanum chaud et à un sillage minéral.",
      },
    ],
    concentration: "30%",
    price50ml: 195,
    price100ml: 285,
    silhouette: "wide",
    capStyle: "walnut-sphere",
    liquidColor: "#8a3522",
    labelBg: "#efe1d0",
    labelText: "#2b1416",
    moodBg: "#f2e7dd",
    moodSeal: "#5d181c",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Black pepper", "Elemi", "Bitter orange"],
        heart: ["Smoked oud", "Atlas cedar", "Frankincense"],
        base: ["Labdanum", "Dark amber", "Guaiac wood"],
      },
      fr: {
        top: ["Poivre noir", "Élémi", "Orange amère"],
        heart: ["Oud fumé", "Cèdre de l'Atlas", "Encens"],
        base: ["Labdanum", "Ambre noir", "Bois de gaïac"],
      },
    },
    tunnelWords: ["ELEMI", "OUD", "CEDAR", "INCENSE", "LABDANUM", "GAÏAC"],
  },
  {
    id: "02",
    slug: "ambre-rouge",
    number: "02",
    name: "Ambre Rouge",
    titleLine1: "AMBRE",
    titleLine2: "Rouge",
    family: { en: "AMBER — SPICED", fr: "AMBRÉ — ÉPICÉ" },
    tagline: {
      en: "Crimson wax on warm linen.",
      fr: "Cire pourpre sur lin tiède.",
    },
    description: {
      en: "Blood orange peel crushed with benzoin tears, saffron threads and roasted tonka.",
      fr: "Écorce d'orange sanguine broyée avec benjoin, safran et fève tonka torréfiée.",
    },
    story: [
      {
        en: "A study in molten resins: Siam benzoin meets bitter red citrus before settling into spiced skin.",
        fr: "Une étude de résines fondues : le benjoin de Siam rencontre l'agrume amer sur peau épicée.",
      },
      {
        en: "Luminous at dusk, dense at midnight, leaving a halo of clove and vanilla husk.",
        fr: "Lumineux au crépuscule, dense à minuit, auréolé de girofle et gousse de vanille.",
      },
    ],
    concentration: "28%",
    price50ml: 185,
    price100ml: 270,
    silhouette: "pillow",
    capStyle: "obsidian-prism",
    liquidColor: "#bd221c",
    labelBg: "#241113",
    labelText: "#eee4da",
    moodBg: "#efe3da",
    moodSeal: "#6e1a1e",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Blood orange", "Saffron", "Pink pepper"],
        heart: ["Cinnamon bark", "Clove bud", "Red myrrh"],
        base: ["Siam benzoin", "Roasted tonka", "Bourbon vanilla"],
      },
      fr: {
        top: ["Orange sanguine", "Safran", "Baie rose"],
        heart: ["Cannelle", "Clou de girofle", "Myrrhe rouge"],
        base: ["Benjoin de Siam", "Tonka grillée", "Vanille Bourbon"],
      },
    },
    tunnelWords: ["SAFFRON", "CLOVE", "MYRRH", "BENZOIN", "TONKA", "AMBER"],
  },
  {
    id: "03",
    slug: "iris-cendre",
    number: "03",
    name: "Iris Cendré",
    titleLine1: "IRIS",
    titleLine2: "Cendré",
    family: { en: "POWDERY — MINERAL", fr: "POUDRÉ — MINÉRAL" },
    tagline: {
      en: "Cold stone and pale butter.",
      fr: "Pierre froide et beurre pâle.",
    },
    description: {
      en: "Aged Florentine orris root dusted over crushed violet leaf, white ash and suede.",
      fr: "Rhizome d'iris de Florence sur feuille de violette, cendre blanche et daim.",
    },
    story: [
      {
        en: "Three winters of drying unlock the chalky, root-deep elegance of pure iris pallida butter.",
        fr: "Trois hivers de séchage révèlent l'élégance crayeuse du beurre d'iris pallida.",
      },
      {
        en: "Restrained and architectural, like dust motes drifting across limestone.",
        fr: "Sobre et architectural, tel un rayon sur le calcaire.",
      },
    ],
    concentration: "26%",
    price50ml: 190,
    price100ml: 275,
    silhouette: "tall",
    capStyle: "ivory-cube",
    liquidColor: "#8f7d86",
    labelBg: "#eee2d4",
    labelText: "#2b1416",
    moodBg: "#f3ece4",
    moodSeal: "#522124",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Angelica seed", "Violet leaf", "Aldehydes"],
        heart: ["Orris butter", "Mimosa", "Carrot seed"],
        base: ["White suede", "Mineral musk", "Ambrette"],
      },
      fr: {
        top: ["Graine d'angélique", "Feuille de violette", "Aldéhydes"],
        heart: ["Beurre d'iris", "Mimosa", "Graine de carotte"],
        base: ["Daim blanc", "Musc minéral", "Ambrette"],
      },
    },
    tunnelWords: ["ANGELICA", "ORRIS", "VIOLET", "CHALK", "SUEDE", "AMBRETTE"],
  },
  {
    id: "04",
    slug: "cedre-nuit",
    number: "04",
    name: "Cèdre Nuit",
    titleLine1: "CÈDRE",
    titleLine2: "Nuit",
    family: { en: "WOODY — AROMATIC", fr: "BOISÉ — AROMATIQUE" },
    tagline: {
      en: "Pine needles under midnight frost.",
      fr: "Aiguilles de pin sous le gel.",
    },
    description: {
      en: "Blue cypress and Virginia cedarwood steeped in cardamom, black plum and moss.",
      fr: "Cyprès bleu et cèdre de Virginie infusés de cardamome, prune noire et mousse.",
    },
    story: [
      {
        en: "Distilled from fallen boughs and damp forest floor when the Mistral sweeps through Grasse.",
        fr: "Distillé de branches tombées et de sous-bois humides quand le Mistral balaie Grasse.",
      },
      {
        en: "Crisp green resin yields to velvety dark plum and dry oakmoss.",
        fr: "La résine verte cède à la prune noire veloutée et à la mousse de chêne.",
      },
    ],
    concentration: "27%",
    price50ml: 175,
    price100ml: 255,
    silhouette: "cylinder",
    capStyle: "ebony-cylinder",
    liquidColor: "#4d5932",
    labelBg: "#221214",
    labelText: "#e9dccb",
    moodBg: "#eee4da",
    moodSeal: "#4a171a",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Green cardamom", "Blue cypress", "Crushed pine"],
        heart: ["Virginia cedar", "Black plum", "Clary sage"],
        base: ["Oakmoss", "Patchouli leaf", "Vetiver root"],
      },
      fr: {
        top: ["Cardamome verte", "Cyprès bleu", "Pin froissé"],
        heart: ["Cèdre de Virginie", "Prune noire", "Sauge sclarée"],
        base: ["Mousse de chêne", "Patchouli", "Vétiver"],
      },
    },
    tunnelWords: ["CYPRESS", "CARDAMOM", "CEDAR", "PLUM", "OAKMOSS", "VETIVER"],
  },
  {
    id: "05",
    slug: "myrrhe-peau",
    number: "05",
    name: "Myrrhe Peau",
    titleLine1: "MYRRHE",
    titleLine2: "Peau",
    family: { en: "BALSAMIC — SKIN", fr: "BALSAMIQUE — PEAU" },
    tagline: {
      en: "Salt, silk and warm collarbone.",
      fr: "Sel, soie et clavicule tiède.",
    },
    description: {
      en: "Somali myrrh resin softened with salted almond milk, white gardenia and skin musk.",
      fr: "Myrrhe de Somalie adoucie de lait d'amande salé, gardénia blanc et musc de peau.",
    },
    story: [
      {
        en: "Intimate rather than loud: bittersweet tears of myrrh dissolve into sun-warmed skin.",
        fr: "Intime plutôt que bruyant : les larmes de myrrhe fondent sur une peau chauffée au soleil.",
      },
      {
        en: "A veil of gardenia petal and salted heliotrope lingers into the morning.",
        fr: "Un voile de gardénia et d'héliotrope salé persiste jusqu'au matin.",
      },
    ],
    concentration: "28%",
    price50ml: 185,
    price100ml: 265,
    silhouette: "square",
    capStyle: "travertine-block",
    liquidColor: "#c26c29",
    labelBg: "#efe1d2",
    labelText: "#2b1416",
    moodBg: "#f3e9df",
    moodSeal: "#6e1a1e",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Sea salt", "Bergamot rind", "Almond blossom"],
        heart: ["Somali myrrh", "White gardenia", "Heliotrope"],
        base: ["Skin musk", "Sandalwood", "Beeswax"],
      },
      fr: {
        top: ["Fleur de sel", "Bergamote", "Fleur d'amandier"],
        heart: ["Myrrhe", "Gardénia blanc", "Héliotrope"],
        base: ["Musc de peau", "Santal", "Cire d'abeille"],
      },
    },
    tunnelWords: ["SALT", "MYRRH", "GARDENIA", "BEESWAX", "SANDAL", "SKIN"],
  },
  {
    id: "06",
    slug: "vetiver-sable",
    number: "06",
    name: "Vétiver Sable",
    titleLine1: "VÉTIVER",
    titleLine2: "Sable",
    family: { en: "EARTHY — DRY", fr: "TERREUX — SEC" },
    tagline: {
      en: "Sun-baked roots and dry grass.",
      fr: "Racines brûlées et herbe sèche.",
    },
    description: {
      en: "Haitian vetiver dug from volcanic sand, tempered with bitter grapefruit and hay.",
      fr: "Vétiver d'Haïti extrait du sable volcanique, pamplemousse amer et foin coupé.",
    },
    story: [
      {
        en: "Sharp citrus rind cuts through the dry crackle of bleached reeds and warm earth.",
        fr: "L'écorce d'agrume tranche le craquement sec des roseaux blanchis et de la terre chaude.",
      },
      {
        en: "Clean, linear and bone-dry with a whisper of roasted hazelnut.",
        fr: "Net, linéaire et sec comme l'os, avec un soupçon de noisette grillée.",
      },
    ],
    concentration: "25%",
    price50ml: 170,
    price100ml: 245,
    silhouette: "cylinder",
    capStyle: "ebony-cylinder",
    liquidColor: "#7e6827",
    labelBg: "#1e1012",
    labelText: "#efe5d8",
    moodBg: "#efe5da",
    moodSeal: "#5a1b1e",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Bitter grapefruit", "Coriander", "Petitgrain"],
        heart: ["Dry hay", "Haitian vetiver", "Cypress leaf"],
        base: ["Roasted root", "Cedar bark", "White amber"],
      },
      fr: {
        top: ["Pamplemousse amer", "Coriandre", "Petitgrain"],
        heart: ["Foin sec", "Vétiver d'Haïti", "Cyprès"],
        base: ["Racine grillée", "Écorce de cèdre", "Ambre blanc"],
      },
    },
    tunnelWords: ["GRAPEFRUIT", "HAY", "VETIVER", "SAND", "ROOT", "CEDAR"],
  },
  {
    id: "07",
    slug: "fleur-de-lait",
    number: "07",
    name: "Fleur de Lait",
    titleLine1: "FLEUR",
    titleLine2: "de Lait",
    family: { en: "LACTONIC — SOFT", fr: "LACTÉ — DOUX" },
    tagline: {
      en: "Steamed milk and bruised petals.",
      fr: "Lait tiède et pétales froissés.",
    },
    description: {
      en: "Porcelain tuberose and rice steam folded into sandalwood cream and white musk.",
      fr: "Tubéreuse de porcelaine et vapeur de riz pliées dans la crème de santal et musc blanc.",
    },
    story: [
      {
        en: "Quiet morning light through sheer curtains: warm milk, crushed stem, and pale wood.",
        fr: "Lumière matinale à travers le voilage : lait tiède, tige froissée et bois pâle.",
      },
      {
        en: "Soft-spoken yet tenacious, clinging to wool scarves for days.",
        fr: "Doux mais tenace, s'accrochant aux étoffes de laine pendant des jours.",
      },
    ],
    concentration: "24%",
    price50ml: 175,
    price100ml: 250,
    silhouette: "square",
    capStyle: "ivory-cube",
    liquidColor: "#ded3bf",
    labelBg: "#efe6d8",
    labelText: "#2b1416",
    moodBg: "#f4ece4",
    moodSeal: "#6b2326",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Rice steam", "Pear skin", "Neroli"],
        heart: ["White tuberose", "Oat milk", "Jasmine tea"],
        base: ["Mysore sandalwood", "Cashmere wood", "White musk"],
      },
      fr: {
        top: ["Vapeur de riz", "Peau de poire", "Néroli"],
        heart: ["Tubéreuse blanche", "Lait d'avoine", "Thé au jasmin"],
        base: ["Santal de Mysore", "Bois de cachemire", "Musc blanc"],
      },
    },
    tunnelWords: ["RICE", "TUBEROSE", "MILK", "JASMINE", "SANDALWOOD", "MUSK"],
  },
  {
    id: "08",
    slug: "cuir-brule",
    number: "08",
    name: "Cuir Brûlé",
    titleLine1: "CUIR",
    titleLine2: "Brûlé",
    family: { en: "LEATHER — SMOKY", fr: "CUIR — FUMÉ" },
    tagline: {
      en: "Warm hands, long roads.",
      fr: "Mains chaudes, longues routes.",
    },
    description: {
      en: "Saddle leather left in the sun, singed birch and black tea.",
      fr: "Cuir de selle laissé au soleil, bouleau roussi et thé noir.",
    },
    story: [
      {
        en: "Macerated in oak casks with smoked black tea leaves before meeting supple Florentine saddle hide.",
        fr: "Macéré en fût de chêne avec du thé noir fumé avant de rencontrer le cuir de selle.",
      },
      {
        en: "Charred birch tar and powdery iris bring shadow; warm amber holds the skin close.",
        fr: "Le bouleau brûlé et l'iris poudré apportent l'ombre ; l'ambre chaud retient la peau.",
      },
    ],
    concentration: "28%",
    price50ml: 185,
    price100ml: 265,
    silhouette: "pillow",
    capStyle: "walnut-sphere",
    liquidColor: "#b84414",
    labelBg: "#d6a472",
    labelText: "#2b1416",
    moodBg: "#eee4da",
    moodSeal: "#6e1a1e",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Black tea", "Bergamot", "Juniper"],
        heart: ["Leather", "Birch", "Iris"],
        base: ["Castoreum", "Patchouli", "Amber"],
      },
      fr: {
        top: ["Thé noir", "Bergamote", "Genièvre"],
        heart: ["Cuir", "Bouleau", "Iris"],
        base: ["Castoréum", "Patchouli", "Ambre"],
      },
    },
    tunnelWords: ["BERGAMOT", "JUNIPER", "LEATHER", "IRIS", "BIRCH", "AMBER"],
  },
  {
    id: "09",
    slug: "figue-blanche",
    number: "09",
    name: "Figue Blanche",
    titleLine1: "FIGUE",
    titleLine2: "Blanche",
    family: { en: "GREEN — LACTONIC", fr: "VERT — LACTÉ" },
    tagline: {
      en: "Snapped branch in midday heat.",
      fr: "Branche cassée sous la chaleur.",
    },
    description: {
      en: "Milky sap from a wild fig bough over crushed leaf, pale stone and cedar.",
      fr: "Sève laiteuse d'un figuier sauvage sur feuille froissée, pierre pâle et cèdre.",
    },
    story: [
      {
        en: "White latex sap drips onto sun-bleached travertine while green leaves release their crisp bitterness.",
        fr: "La sève blanche coule sur le travertin blanchi tandis que les feuilles libèrent leur amertume.",
      },
      {
        en: "Cool, mineral and luminous from first spray to twilight.",
        fr: "Frais, minéral et lumineux du premier souffle au crépuscule.",
      },
    ],
    concentration: "26%",
    price50ml: 180,
    price100ml: 260,
    silhouette: "wide",
    capStyle: "travertine-block",
    liquidColor: "#dad3b5",
    labelBg: "#ece2d4",
    labelText: "#2b1416",
    moodBg: "#f1eae0",
    moodSeal: "#5f2023",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Fig leaf", "Galbanum", "Green mandarin"],
        heart: ["White fig sap", "Coconut water", "Iris root"],
        base: ["Blonde cedar", "Tonka", "White musk"],
      },
      fr: {
        top: ["Feuille de figuier", "Galbanum", "Mandarine verte"],
        heart: ["Sève de figue", "Eau de coco", "Racine d'iris"],
        base: ["Cèdre blond", "Tonka", "Musc blanc"],
      },
    },
    tunnelWords: ["FIG LEAF", "GALBANUM", "SAP", "STONE", "CEDAR", "MUSK"],
  },
  {
    id: "10",
    slug: "rose-ebene",
    number: "10",
    name: "Rose Ébène",
    titleLine1: "ROSE",
    titleLine2: "Ébène",
    family: { en: "FLORAL — WOODY", fr: "FLORAL — BOISÉ" },
    tagline: {
      en: "Velvet thorns in dark lacquer.",
      fr: "Épines de velours et laque noire.",
    },
    description: {
      en: "Centifolia rose petals charred over ebony wood, clove bud and crimson wine lees.",
      fr: "Pétales de rose Centifolia roussis sur bois d'ébène, girofle et lie de vin pourpre.",
    },
    story: [
      {
        en: "Nothing innocent about this Grasse rose: steeped in black pepper and pressed against dark timber.",
        fr: "Rien d'innocent dans cette rose de Grasse : infusée de poivre noir sur bois sombre.",
      },
      {
        en: "Deep crimson juice settles into smoky patchouli and dried plum skin.",
        fr: "Le jus pourpre s'installe sur un patchouli fumé et une peau de prune séchée.",
      },
    ],
    concentration: "29%",
    price50ml: 195,
    price100ml: 285,
    silhouette: "tall",
    capStyle: "obsidian-prism",
    liquidColor: "#be1f21",
    labelBg: "#210e10",
    labelText: "#eadbcb",
    moodBg: "#ede2d8",
    moodSeal: "#6e1a1e",
    moodAccent: "#b3261e",
    notes: {
      en: {
        top: ["Black pepper", "Redcurrant", "Clove"],
        heart: ["Centifolia rose", "Dried plum", "Geranium"],
        base: ["Ebony wood", "Dark patchouli", "Civet musk"],
      },
      fr: {
        top: ["Poivre noir", "Groseille", "Girofle"],
        heart: ["Rose Centifolia", "Prune séchée", "Géranium"],
        base: ["Bois d'ébène", "Patchouli noir", "Musc"],
      },
    },
    tunnelWords: ["CLOVE", "CENTIFOLIA", "PLUM", "EBONY", "PATCHOULI", "ROSE"],
  },
];

export const CAMPAIGN_PHOTOS: CampaignPhoto[] = [
  {
    id: "c01",
    number: "01",
    title: { en: "Sunlit plaster", fr: "Plâtre au soleil" },
    category: "ATELIER",
    image: "/campaign/01-sunlit-plaster.png",
    fragranceSlug: "figue-blanche",
  },
  {
    id: "c02",
    number: "02",
    title: { en: "Gilded hour", fr: "Heure dorée" },
    category: "CAMPAIGN",
    image: "/campaign/02-gilded-hour.png",
    fragranceSlug: "ambre-rouge",
  },
  {
    id: "c03",
    number: "03",
    title: { en: "Velvet dark", fr: "Velours sombre" },
    category: "NIGHT",
    image: "/campaign/03-velvet-dark.png",
    fragranceSlug: "rose-ebene",
  },
  {
    id: "c04",
    number: "04",
    title: { en: "The mirror", fr: "Le miroir" },
    category: "ATELIER",
    image: "/campaign/04-mirror.png",
    fragranceSlug: "iris-cendre",
  },
  {
    id: "c05",
    number: "05",
    title: { en: "Pearl noir", fr: "Perle noire" },
    category: "NIGHT",
    image: "/campaign/05-pearl-noir.png",
    fragranceSlug: "myrrhe-peau",
  },
  {
    id: "c06",
    number: "06",
    title: { en: "After hours", fr: "Après minuit" },
    category: "NIGHT",
    image: "/campaign/06-after-hours.png",
    fragranceSlug: "oud-fume",
  },
  {
    id: "c07",
    number: "07",
    title: { en: "Morning sheets", fr: "Draps du matin" },
    category: "SKIN",
    image: "/campaign/07-morning-sheets.png",
    fragranceSlug: "fleur-de-lait",
  },
  {
    id: "c08",
    number: "08",
    title: { en: "Cypress", fr: "Cyprès" },
    category: "NIGHT",
    image: "/campaign/08-cypress.png",
    fragranceSlug: "cedre-nuit",
  },
  {
    id: "c09",
    number: "09",
    title: { en: "Low light", fr: "Lumière basse" },
    category: "NIGHT",
    image: "/campaign/09-low-light.png",
    fragranceSlug: "cuir-brule",
  },
  {
    id: "c10",
    number: "10",
    title: { en: "Black silk", fr: "Soie noire" },
    category: "NIGHT",
    image: "/campaign/10-black-silk.png",
    fragranceSlug: "rose-ebene",
  },
  {
    id: "c11",
    number: "11",
    title: { en: "The mist", fr: "La brume" },
    category: "SKIN",
    image: "/campaign/11-the-mist.png",
    fragranceSlug: "vetiver-sable",
  },
];

export const MANIFESTO_RING = {
  en: "WE DISTILL • WE MACERATE • WE WAIT • WE REMEMBER • ",
  fr: "NOUS DISTILLONS • NOUS MACÉRONS • NOUS ATTENDONS • NOUS SOUVENONS • ",
};
