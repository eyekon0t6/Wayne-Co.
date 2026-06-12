// =========================================================================
// WAYNE & CO. - UNIFIED CENTRAL DATABASE INVENTORY MATRIX
// =========================================================================

let bagProducts = [
  // --- 1. BAGS COLLECTION SUBSET (IDs 1 - 100) ---
  {
    id: 1,
    name: 'Premium Leather Tote',
    price: 12500.00,
    category: 'utility',
    image: '../img/fine bags/totebag w.png',
    description: 'A refined leather tote with a structured silhouette, soft satin lining, and hand-finished hardware. Designed for daily commutes, office essentials, and polished travel days with plenty of room for your essentials.'
  },
  {
    id: 2,
    name: 'New Gen Crossbody Bag',
    price: 9450.00,
    category: 'evening',
    image: '../img/fine bags/crossbody w.png',
    description: 'This compact crossbody balances comfort and elegance with an adjustable strap, secure zip compartments, and a lightweight body that feels effortless from brunch to evening plans. A versatile piece for modern city dressing.'
  },
  {
    id: 3,
    name: 'Executive Briefcase',
    price: 16800.00,
    category: 'executive',
    image: '../img/fine bags/briefcase w.png',
    description: 'Built for professionals, this executive briefcase combines premium leather panels, reinforced stitching, and layered compartments for laptop, notes, and accessories. It is a polished, durable choice for meetings, travel, and business-ready style.'
  },
  {
    id: 4,
    name: 'Evening Clutch',
    price: 8250.00,
    category: 'evening',
    image: '../img/fine bags/evening clutch w.png',
    description: 'A sleek evening clutch with a compact profile, clean lines, and a luxe finish that elevates formal events, cocktail evenings, and special occasions. Its refined structure makes it ideal for carrying just the essentials in style.'
  },
  {
    id: 5,
    name: 'Weekend Duffle',
    price: 13900.00,
    category: 'utility',
    image: '../img/fine bags/dufflebag w.png',
    description: 'A spacious weekend duffle made from durable canvas with reinforced trim, strong handles, and generous storage for gym gear, travel outfits, and overnight essentials. It combines utility and premium design for active weekends.'
  },
  {
    id: 6,
    name: 'Backpack Pro',
    price: 10500.00,
    category: 'utility',
    image: '../img/fine bags/backpack w.png',
    description: 'A contemporary tech backpack with hidden organization pockets, weather-resistant lining, and ergonomic support for laptops, chargers, and daily carry. It is made for commuters, students, and travelers who value smart storage and clean presentation.'
  },

  // --- 2. FINE FRAGRANCES SUBSET (IDs 101 - 200) ---
  {
    id: 101,
    name: 'Calamansi d\'Or',
    price: 5200.00,
    category: 'citrus',
    image: '../img/fine fragrance/Calamansi w.png',
    description: 'Calamansi d’Or opens with bright citrus freshness, layered with warm amber and golden woods for a confident, sunlit trail. This uplifting fragrance is perfect for daytime wear, casual sophistication, and sunny tropical charm.'
  },
  {
    id: 102,
    name: 'Bamboo Horizon',
    price: 5800.00,
    category: 'fresh',
    image: '../img/fine fragrance/bamboo horizon.png',
    description: 'Bamboo Horizon delivers a crisp green opening with dewy bamboo, clean botanical notes, and a soft white musk base. It feels airy, modern, and refreshing, making it an ideal everyday scent for a light, polished finish.'
  },
  {
    id: 103,
    name: 'Luna Nocturne',
    price: 6500.00,
    category: 'floral',
    image: '../img/fine fragrance/Luna w.png',
    description: 'Luna Nocturne unfolds with midnight jasmine, velvety vanilla orchid, and deep musk for a warm, romantic evening scent. Its smooth floral depth makes it perfect for formal nights, date evenings, and intimate gatherings.'
  },
  {
    id: 104,
    name: 'Sol Aura',
    price: 5400.00,
    category: 'citrus',
    image: '../img/fine fragrance/Sun.png',
    description: 'Sol Aura is a radiant citrus perfume with sun-kissed brightness and a grounded sandalwood dry-down. It offers a bright, energizing trail that feels clear, elegant, and effortlessly uplifting throughout the day.'
  },
  {
    id: 105,
    name: 'Romantic Rose',
    price: 6100.00,
    category: 'floral',
    image: '../img/fine fragrance/Romantic w.png',
    description: 'Romantic Rose blends dew-kissed petals with soft woods and a clean, polished finish for a graceful floral fragrance. It is gentle yet memorable, ideal for lovers of refined floral scents with a modern edge.'
  },
  {
    id: 106,
    name: 'Secret Garden',
    price: 5600.00,
    category: 'fresh',
    image: '../img/fine fragrance/secret w.png',
    description: 'Secret Garden opens with lush greenery, fresh rain accords, and subtle wild florals that create a natural, calming aura. It feels botanical and relaxing, like an escape into a private garden at the start of spring.'
  },
  {
    id: 107,
    name: 'Oud Brown',
    price: 6800.00,
    category: 'woody',
    image: '../img/fine fragrance/Brown w.png',
    description: 'Oud Brown delivers a deep, smoky wood profile with resinous warmth and rich complexity. This bold perfume is made for customers who prefer a stronger, sophisticated signature with a luxurious trail.'
  },
  {
    id: 108,
    name: 'Atelier No. 12',
    price: 7200.00,
    category: 'prestige',
    image: '../img/fine fragrance/fragrance12.png',
    description: 'Atelier No. 12 is our most elevated fragrance expression, combining rare accords, polished depth, and a long-lasting trail that lingers beautifully. It is a statement scent for those who want a high-end signature presence.'
  },

  // --- 3. SKINCARE APOTHECARY SUBSET (IDs 201+) ---
  {
    id: 201,
    name: 'Bamboo Botanical Essence',
    price: 3450.00,
    category: 'hydrate',
    image: '../img/skincare apothecary/bambooo.png',
    description: 'This lightweight essence is infused with organic bamboo water to deliver deep hydration, soothe the skin barrier, and promote a fresh, balanced complexion. It is ideal for daily use after cleansing or before layering other skincare products.'
  },
  {
    id: 202,
    name: 'Coconut Hydra-Infusion',
    price: 2950.00,
    category: 'hydrate',
    image: '../img/skincare apothecary/coconuthydra.png',
    description: 'Coconut Hydra-Infusion combines coconut-rich hydration with a silky texture that helps lock in moisture and soften the skin. It leaves the complexion looking luminous, well-nourished, and comfortably plump throughout the day.'
  },
  {
    id: 203,
    name: 'Micro-Polishing Exfoliator',
    price: 3800.00,
    category: 'renew',
    image: '../img/skincare apothecary/exfoliator.png',
    description: 'This gentle exfoliating cream uses ultra-fine particles to lift away dull surface buildup, smooth texture, and brighten the complexion. It is recommended for routine polish care and helps reveal softer, more radiant skin.'
  },
  {
    id: 204,
    name: 'Advanced Eye Repair Cream',
    price: 4200.00,
    category: 'treatment',
    image: '../img/skincare apothecary/eyecream.png',
    description: 'Advanced Eye Repair Cream is formulated to hydrate delicate under-eye skin, reduce the appearance of tiredness, and support smoother texture over time. Its rich yet comfortable formula is perfect for morning and evening care.'
  },
  {
    id: 205,
    name: 'Clarifying Clay Facial Mask',
    price: 3600.00,
    category: 'renew',
    image: '../img/skincare apothecary/facemask.png',
    description: 'This clay facial mask draws out excess oil, refines pores, and helps remove built-up impurities with a nutrient-rich botanical blend. It leaves the skin feeling clarified, soft, and refreshed after each treatment.'
  },
  {
    id: 206,
    name: 'Verdant Botanical Serum',
    price: 5200.00,
    category: 'treatment',
    image: '../img/skincare apothecary/Green Serum.png',
    description: 'Verdant Botanical Serum is rich in antioxidant botanicals that help defend against environmental stress while supporting a smoother, healthier-looking complexion. It is a smart choice for daily protection and brightening routines.'
  },
  {
    id: 207,
    name: 'Hyaluronic Acid Plump Serum',
    price: 4850.00,
    category: 'hydrate',
    image: '../img/skincare apothecary/hyaluronic serum.png',
    description: 'Hyaluronic Acid Plump Serum uses multi-molecular hydration technology to attract and hold moisture deep within the skin. It helps improve softness, elasticity, and a visibly plumper appearance with every use.'
  },
  {
    id: 208,
    name: 'Turmeric Radiance Complex',
    price: 4100.00,
    category: 'brighten',
    image: '../img/skincare apothecary/turmeric.png',
    description: 'Turmeric Radiance Complex combines golden turmeric and brightening actives to help reduce visible dullness and uneven tone. It supports a luminous, balanced complexion that looks refreshed and naturally radiant.'
  },
  {
    id: 209,
    name: 'The Atelier Skincare Set',
    price: 18500.00,
    category: 'prestige',
    image: '../img/skincare apothecary/skincareline.png',
    description: 'The Atelier Skincare Set brings together a complete routine of hydration, renewal, and treatment essentials in one curated collection. It is ideal for customers who want an all-in-one luxury ritual for visible glow and total skin care confidence.'
  }
];

bagProducts = bagProducts.map((item, index) => ({
  ...item,
  stock: 8 + (index % 7) * 3 + (item.id % 5)
}));
window.bagProducts = bagProducts;
