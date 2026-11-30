import { LastShape, ShoeCategory, ShoeProduct } from '../types/shop';

export const UK_SIZES: readonly number[] = [
  5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 11.5, 12.0, 12.5, 13.0,
];

function buildSizeInventory(overrides: Record<string, number> = {}): Record<string, number> {
  const base: Record<string, number> = {};
  for (const size of UK_SIZES) {
    const key = size.toFixed(1);
    base[key] = overrides[key] ?? (size >= 7.5 && size <= 10.5 ? 6 : 3);
  }
  return base;
}

export const SHOE_CATALOG: readonly ShoeProduct[] = [
  {
    id: 'mayfair-cap-toe-oxford',
    skuPrefix: 'HC-OXF-202',
    name: 'The Mayfair Cap-Toe Oxford',
    subtitle: 'Hand-lasted closed-lacing dress shoe',
    category: ShoeCategory.OXFORD,
    priceUsd: 685,
    last: LastShape.LAST_888,
    construction: '270-Degree Goodyear Welt',
    sole: 'Single Oak-Bark J.R. Rendenbach Leather',
    heelHeightMm: 26,
    imageUrl: '/src/assets/images/shoe_mayfair_oxford_1796019722831.jpg',
    description:
      'Cut from full-grain French museum calfskin and lasted over our sculpted 888 chisel form. Features a closed-channel fiddleback waist and beveled heel stack finished by hand.',
    featuredRank: 1,
    variants: [
      {
        id: 'black-museum-calf',
        name: 'Black Museum Calf',
        swatchHex: '#1D1D1F',
        tannery: 'Tanneries Du Puy, France',
        stockBySize: buildSizeInventory({ '8.0': 4, '9.5': 2, '12.5': 0 }),
      },
      {
        id: 'espresso-box-calf',
        name: 'Espresso Box Calf',
        swatchHex: '#3B2820',
        tannery: 'Weinheimer Leder, Germany',
        stockBySize: buildSizeInventory({ '7.5': 3, '10.0': 5, '13.0': 1 }),
      },
    ],
  },
  {
    id: 'savile-double-monk',
    skuPrefix: 'HC-MNK-888',
    name: 'The Savile Double Monk',
    subtitle: 'Twin brushed-brass buckle dress silhouette',
    category: ShoeCategory.MONK_STRAP,
    priceUsd: 720,
    last: LastShape.LAST_888,
    construction: '360-Degree Goodyear Welt',
    sole: 'Closed-Channel Oak-Bark Leather',
    heelHeightMm: 27,
    imageUrl: '/src/assets/images/shoe_savile_monk_1796019722675.jpg',
    description:
      'Hand-burnished oxblood calfskin paired with solid sand-cast brass buckles. Designed to transition effortlessly from worsted flannel tailoring to black-tie evening wear.',
    featuredRank: 2,
    variants: [
      {
        id: 'oxblood-box-calf',
        name: 'Oxblood Box Calf',
        swatchHex: '#5E1E1B',
        tannery: 'Tannerie d’Annonay, France',
        stockBySize: buildSizeInventory({ '8.5': 3, '11.0': 2 }),
      },
      {
        id: 'obsidian-calf',
        name: 'Obsidian Black Calf',
        swatchHex: '#18181A',
        tannery: 'Tannerie d’Annonay, France',
        stockBySize: buildSizeInventory({ '9.0': 5, '6.0': 1 }),
      },
    ],
  },
  {
    id: 'belgravia-penny-loafer',
    skuPrefix: 'HC-LOF-341',
    name: 'The Belgravia Penny Loafer',
    subtitle: 'Hand-sewn apron slip-on in cognac calf',
    category: ShoeCategory.LOAFER,
    priceUsd: 595,
    last: LastShape.LAST_341,
    construction: '270-Degree Goodyear Welt',
    sole: 'Flexible Single Oak-Bark Leather',
    heelHeightMm: 24,
    imageUrl: '/src/assets/images/shoe_belgravia_loafer_1796019723684.jpg',
    description:
      'An unlined vamp paired with a structured heel counter for immediate anatomical moulding. Hand-stitched apron seam completed with waxed linen cord.',
    featuredRank: 3,
    variants: [
      {
        id: 'dark-cognac-calf',
        name: 'Dark Cognac Calf',
        swatchHex: '#7A4022',
        tannery: 'Ilcea, Italy',
        stockBySize: buildSizeInventory({ '7.0': 4, '8.5': 6, '12.0': 1 }),
      },
      {
        id: 'snuff-repello-suede',
        name: 'Snuff Repello Suede',
        swatchHex: '#8E5B32',
        tannery: 'Charles F. Stead, Leeds',
        stockBySize: buildSizeInventory({ '8.0': 2, '10.0': 4 }),
      },
    ],
  },
  {
    id: 'st-james-split-toe-derby',
    skuPrefix: 'HC-DRB-202',
    name: 'The St. James Split-Toe Derby',
    subtitle: 'Boar-bristle hand-sewn Norwegian apron',
    category: ShoeCategory.DERBY,
    priceUsd: 760,
    last: LastShape.LAST_202,
    construction: 'Split-Reverse Storm Welt',
    sole: 'Double Oak-Bark & Dainite Studded Heel',
    heelHeightMm: 28,
    imageUrl: '/src/assets/images/shoe_stjames_derby_1796019724150.jpg',
    description:
      'Built on the generous 202 round last with a protective split-reverse storm welt. Hand-pieced toe seam requires ninety minutes of needlework per pair.',
    featuredRank: 4,
    variants: [
      {
        id: 'dark-espresso-calf',
        name: 'Dark Espresso Calf',
        swatchHex: '#33241D',
        tannery: 'Horween / Weinheimer',
        stockBySize: buildSizeInventory({ '9.0': 4, '10.5': 3 }),
      },
      {
        id: 'chestnut-grain',
        name: 'Chestnut Scotch Grain',
        swatchHex: '#633722',
        tannery: 'Tannerie Haas, Alsace',
        stockBySize: buildSizeInventory({ '8.0': 3, '11.5': 2 }),
      },
    ],
  },
  {
    id: 'kensington-chelsea-boot',
    skuPrefix: 'HC-BOT-341',
    name: 'The Kensington Dress Chelsea',
    subtitle: 'Wholecut ankle silhouette with tailored gusset',
    category: ShoeCategory.BOOT,
    priceUsd: 840,
    last: LastShape.LAST_341,
    construction: '360-Degree Goodyear Welt',
    sole: 'City Rubber-Inlaid Oak-Bark Leather',
    heelHeightMm: 29,
    imageUrl: '/src/assets/images/shoe_kensington_chelsea_1796019723720.jpg',
    description:
      'Blocked from a single seamless piece of supple walnut box calf around the ankle. Tailored silhouette sits cleanly beneath pleated dress trousers.',
    featuredRank: 5,
    variants: [
      {
        id: 'walnut-box-calf',
        name: 'Walnut Box Calf',
        swatchHex: '#4E2F23',
        tannery: 'Tanneries Du Puy, France',
        stockBySize: buildSizeInventory({ '8.5': 5, '10.0': 2, '5.5': 0 }),
      },
      {
        id: 'midnight-black-calf',
        name: 'Midnight Black Calf',
        swatchHex: '#171718',
        tannery: 'Weinheimer Leder, Germany',
        stockBySize: buildSizeInventory({ '9.5': 4, '11.0': 3 }),
      },
    ],
  },
];

export const LAST_REFERENCE_SPECS = [
  {
    last: LastShape.LAST_202,
    toeProfile: 'Classic Almond Round',
    instepVolume: 'Medium-High',
    heelCup: 'Balanced Support',
    recommendedFor: 'All-day walking, wider forefeet, Derbies',
  },
  {
    last: LastShape.LAST_888,
    toeProfile: 'Soft Square Chisel',
    instepVolume: 'Standard Tailored',
    heelCup: 'Snug Contoured',
    recommendedFor: 'Formal tailoring, Oxfords, Double Monks',
  },
  {
    last: LastShape.LAST_341,
    toeProfile: 'Elongated Soft Almond',
    instepVolume: 'Low-Medium',
    heelCup: 'Tapered Slip-On Hold',
    recommendedFor: 'Loafers, Wholecut Dress Boots',
  },
] as const;

export const GOODYEAR_LAYERS = [
  {
    id: 'upper',
    title: '01. Full-Grain Box Calf Upper',
    thickness: '1.4 mm',
    detail:
      'Drum-dyed French and German calfskin cut exclusively from the tight-fibered bend and lasted by hand over beechwood forms for 14 days.',
  },
  {
    id: 'cork',
    title: '02. Granulated Portuguese Cork Bed',
    thickness: '4.5 mm',
    detail:
      'Heat-activated natural cork cavity fills the space between insole and outsole, forming a custom biomechanical impression of the wearer’s foot.',
  },
  {
    id: 'welt',
    title: '03. Vegetable-Tanned Storm & Flat Welt',
    thickness: '3.2 mm',
    detail:
      'Lock-stitched to both the canvas gemming rib and upper leather with waxed linen cord, allowing full factory resoling without disturbing the upper.',
  },
  {
    id: 'shank',
    title: '04. Tempered Spring-Steel Arch Shank',
    thickness: '1.8 mm',
    detail:
      'Anchored longitudinally beneath the arch to preserve torsional rigidity and prevent waist collapse across decades of formal wear.',
  },
  {
    id: 'outsole',
    title: '05. Pit-Tanned Oak-Bark Outsole',
    thickness: '5.5 mm',
    detail:
      'Slow-tanned for twelve months in oak-bark liquor pits, closed-channel stitched, and finished with hot-iron edge burnishing.',
  },
] as const;
