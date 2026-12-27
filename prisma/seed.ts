import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();

type SeedProduct = {
  name: string;
  slug: string;
  grade: string;
  dimensions: string;
  finish: string;
  unit: 'piece' | 'set' | 'pack' | 'dozen';
  indicativeRate: number | null;
  showPrice: boolean;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'ON_ORDER';
  isFeatured: boolean;
  sortOrder: number;
  description: string;
  technicalNotes: string;
  images?: { filename: string; alt: string }[];
};

const CATEGORIES: {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  products: SeedProduct[];
}[] = [
  {
    name: 'Cookware',
    slug: 'cookware',
    description: 'Triply kadas, non-stick tawas and casseroles for everyday Kerala cooking.',
    sortOrder: 1,
    products: [
      {
        name: 'Triply Stainless Steel Kadai with Lid — 24 cm',
        slug: 'triply-stainless-steel-kadai-24-cm',
        grade: 'Triply stainless steel (SS 304 inner)',
        dimensions: '24 cm · 3.5 L',
        finish: 'Mirror polish · Induction & gas ready',
        unit: 'piece',
        indicativeRate: 1990,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 1,
        description:
          'A heavy-base triply kadai for daily sabzis, curries and frying. Three bonded layers — stainless steel inside, an aluminium core and a magnetic steel base — spread heat evenly without hot spots, so it works on gas, induction and ceramic cooktops alike. Comes with a tempered glass lid and stay-cool handles.',
        technicalNotes:
          'Food-grade SS 304 inner layer · 2.5 mm triply base · Riveted stay-cool handles · Tempered glass lid with steam vent · Induction, gas and ceramic compatible · Hand wash recommended'
      },
      {
        name: 'Non-Stick Dosa Tawa — 28 cm',
        slug: 'non-stick-dosa-tawa-28-cm',
        grade: '3-layer non-stick coated aluminium',
        dimensions: '28 cm diameter · 4 mm thick',
        finish: 'PFOA-free non-stick coating',
        unit: 'piece',
        indicativeRate: 1150,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 2,
        description:
          'A wide, flat tawa built for crisp dosas, uttapams and chapatis. The forged aluminium body heats quickly and evenly, and the triple-layer PFOA-free coating releases food cleanly with very little oil. The stay-cool handle stays comfortable through a full breakfast service.',
        technicalNotes:
          'Forged aluminium body · PFOA-free, 3-layer non-stick coating · Heat-diffusing 4 mm base · Stay-cool bakelite handle · Works on gas; use a diffuser on induction · Hand wash with a soft sponge'
      },
      {
        name: 'Enamelled Cast-Iron Casserole — 3 L',
        slug: 'enamelled-cast-iron-casserole-3l',
        grade: 'Cast iron with enamelled finish',
        dimensions: '3 L · 24 cm · with lid',
        finish: 'Glossy enamel · Amber',
        unit: 'piece',
        indicativeRate: 3499,
        showPrice: true,
        stockStatus: 'LOW_STOCK',
        isFeatured: false,
        sortOrder: 3,
        description:
          'A sturdy cast-iron casserole that moves from stovetop to dining table. The enamelled finish needs no seasoning, holds heat beautifully for slow-cooked curries and biryanis, and wipes clean easily. A long-lasting piece for family kitchens and weekend cooking.',
        technicalNotes:
          'Heavy cast-iron body for even heat retention · Chip-resistant enamel coating · Self-basting lid with steel knob · Oven-safe up to 240°C · Works on gas, induction and ceramic · Hand wash and dry promptly',
        images: [
          {
            filename: 'casserole-pot.jpg',
            alt: 'Amber enamelled cast-iron casserole pot with lid and side handles'
          }
        ]
      }
    ]
  },
  {
    name: 'Pressure Cookers',
    slug: 'pressure-cookers',
    description: 'Outer-lid and inner-lid stainless steel and aluminium cookers in every family size.',
    sortOrder: 2,
    products: [
      {
        name: 'Stainless Steel Outer-Lid Pressure Cooker — 5 L',
        slug: 'stainless-steel-pressure-cooker-5l',
        grade: 'Food-grade stainless steel (SS 304)',
        dimensions: '5 L · 22 cm base',
        finish: 'Mirror polish · Induction ready',
        unit: 'piece',
        indicativeRate: 2299,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: true,
        sortOrder: 1,
        description:
          'Our most-asked-for family cooker. The outer-lid design is easy to lock and open, with a sturdy stainless steel body that will not react with food and an induction-friendly base. Ideal for rice, dal, meat curries, biryani and pressure-cooked vegetables for four to six people.',
        technicalNotes:
          'Food-grade SS 304 body · Induction-compatible honeycomb base · Spring-loaded safety valve and gasket release valve · Extra-thick bottom for even heat · 2-year warranty on manufacturing defects · Brand may vary with stock (Prestige, Butterfly, Greenchef)',
        images: [
          {
            filename: 'pressure-cooker-shelf.jpg',
            alt: 'Stainless steel pressure cookers and cookware boxes on the shelf at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Inner-Lid Stainless Steel Pressure Cooker — 3 L',
        slug: 'inner-lid-pressure-cooker-3l',
        grade: 'Food-grade stainless steel (SS 304)',
        dimensions: '3 L · 18 cm base',
        finish: 'Mirror polish',
        unit: 'piece',
        indicativeRate: 1899,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 2,
        description:
          'A compact inner-lid cooker for small families, students and quick weekday meals. The lid fits inside the rim so there is no protruding lip, making it easy to store and clean. Cooks rice, dal and vegetables for two to three people in minutes.',
        technicalNotes:
          'Food-grade SS 304 body and lid · Precision-fit inner lid · Safety valve and long handle · Gas and induction compatible · 2-year warranty on manufacturing defects · Hand wash recommended'
      },
      {
        name: 'Aluminium Outer-Lid Pressure Cooker — 7 L',
        slug: 'aluminium-pressure-cooker-7l',
        grade: 'Heavy-gauge aluminium',
        dimensions: '7 L · 24 cm base',
        finish: 'Matte silver',
        unit: 'piece',
        indicativeRate: 2150,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 3,
        description:
          'The big-family and small-catering workhorse. Heavy-gauge aluminium heats fast, keeps the cooker light to handle and is a dependable choice for large pots of rice, biryani and gravy. Fits comfortably on a standard gas burner.',
        technicalNotes:
          'Heavy-gauge aluminium body · Outer lid with sturdy handle · Dual safety valve · Gas compatible · 2-year warranty on manufacturing defects · Hand wash recommended'
      }
    ]
  },
  {
    name: 'Utensils & Storage',
    slug: 'utensils-storage',
    description: 'Hot pots, tumblers, tiffin carriers and airtight containers to stock your kitchen.',
    sortOrder: 3,
    products: [
      {
        name: 'Stainless Steel Storage Container Set — 12 pcs',
        slug: 'stainless-steel-storage-container-set',
        grade: 'Food-grade stainless steel',
        dimensions: '12 pcs · 6 sizes (350 ml – 3 L)',
        finish: 'Mirror polish · Tight-fit lids',
        unit: 'set',
        indicativeRate: 1290,
        showPrice: true,
        stockStatus: 'LOW_STOCK',
        isFeatured: true,
        sortOrder: 1,
        description:
          'A complete set of stackable stainless steel containers for the kitchen — dals, atta, rice, snacks, leftovers and lunch-box portions. The mirror-polished body is rust-resistant and easy to clean, and each container comes with a snug lid to keep contents fresh.',
        technicalNotes:
          'Set of 12 containers in 6 useful sizes · Food-grade, rust-resistant stainless steel · Stackable, space-saving design · Tight-fitting lids · Freezer and fridge safe · Hand wash with mild detergent',
        images: [
          {
            filename: 'ss-storage-containers.jpg',
            alt: 'Stainless steel storage containers and tiffin carriers on display at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Stainless Steel Hot Pot & Serving Bowl Set — 6 pcs',
        slug: 'stainless-steel-hot-pot-serving-set',
        grade: 'Food-grade stainless steel',
        dimensions: '6 pcs · 1.5 L outer pot + 5 bowls',
        finish: 'Mirror polish · Glass lid',
        unit: 'set',
        indicativeRate: 1450,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 2,
        description:
          'Keep rotis, curries and rice piping hot at the table. The insulated outer pot holds five serving bowls under a glass lid, so you can bring everything to the dining table in one trip — perfect for family dinners, guests and festive lunches.',
        technicalNotes:
          'Food-grade stainless steel inner bowls · Insulated outer pot keeps food warm · Tempered glass lid with steam vent · Set of 6 pieces · Easy-clean mirror finish · Hand wash recommended',
        images: [
          {
            filename: 'ss-hot-pots.jpg',
            alt: 'Stainless steel hot pots and serving bowls on the shelf at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Stainless Steel Tumbler & Mug Set — 6 pcs',
        slug: 'stainless-steel-tumbler-mug-set',
        grade: 'Food-grade stainless steel',
        dimensions: '6 pcs · 300 ml tumblers',
        finish: 'Mirror polish',
        unit: 'set',
        indicativeRate: 390,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 3,
        description:
          'Everyday steel tumblers that are just right for tea, coffee, water or buttermilk. Unbreakable, light in hand and rust-resistant, they are a smart swap for glass in family kitchens and a must-have for hotels and canteens.',
        technicalNotes:
          'Set of 6 food-grade SS tumblers · 300 ml capacity each · Rust-resistant mirror finish · Unbreakable and lightweight · Dishwasher safe · Ideal for home and commercial use',
        images: [
          {
            filename: 'steel-tumblers.jpg',
            alt: 'Stainless steel tumblers and mugs arranged on the shelf at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Airtight Ceramic Storage Canisters — 3 pcs',
        slug: 'airtight-ceramic-storage-canisters',
        grade: 'Ceramic with bamboo lid',
        dimensions: '3 pcs · 600 ml / 800 ml / 1 L',
        finish: 'Matte white · Airtight silicone seal',
        unit: 'set',
        indicativeRate: 1299,
        showPrice: true,
        stockStatus: 'LOW_STOCK',
        isFeatured: false,
        sortOrder: 4,
        description:
          'Smart, stackable ceramic jars for tea, coffee, sugar, spices and dry snacks. The natural bamboo lids have a food-safe silicone seal that keeps moisture out, while the clean white glaze looks at home on open shelves and countertops.',
        technicalNotes:
          'Set of 3 stoneware canisters · Natural bamboo lids with airtight silicone gasket · Lead-free food-safe glaze · Assorted 600 ml, 800 ml and 1 L sizes · Wipe clean with a damp cloth · Not for liquids',
        images: [
          {
            filename: 'ceramic-canisters.jpg',
            alt: 'White ceramic storage canisters with natural bamboo lids and silicone seals'
          }
        ]
      }
    ]
  },
  {
    name: 'Dining & Serving',
    slug: 'dining-serving',
    description: 'Dinner sets, festive serving dishes and cutlery for family meals and celebrations.',
    sortOrder: 4,
    products: [
      {
        name: 'Ceramic Dinner Set — 18 pcs',
        slug: 'ceramic-dinner-set-18-pcs',
        grade: 'High-fired stoneware ceramic',
        dimensions: '18 pcs · dinner plates, quarter plates, bowls',
        finish: 'Speckled glaze',
        unit: 'set',
        indicativeRate: 2799,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 1,
        description:
          'A coordinated stoneware dinner set for everyday meals and guests alike. The high-fired ceramic resists chipping and staining, and the soft speckled glaze works with both modern and traditional table settings. Includes dinner plates, quarter plates and curry bowls for six.',
        technicalNotes:
          '18 pieces — 6 dinner plates, 6 quarter plates, 6 bowls · High-fired stoneware, chip-resistant · Lead and cadmium free glaze · Microwave and dishwasher safe · Oven-safe up to 180°C · Gift-ready packaging',
        images: [
          {
            filename: 'ceramic-dinner-set.jpg',
            alt: 'Speckled ceramic dinner plates and bowls arranged with wooden serving boards'
          }
        ]
      },
      {
        name: 'Festive Dinner & Serving Set — 24 pcs',
        slug: 'festive-dinner-serving-set-24-pcs',
        grade: 'Fine porcelain with gold rim',
        dimensions: '24 pcs · dinner & side plates, bowls, platters, cups',
        finish: 'Glossy white with gold rim',
        unit: 'set',
        indicativeRate: null,
        showPrice: false,
        stockStatus: 'ON_ORDER',
        isFeatured: false,
        sortOrder: 2,
        description:
          'Make Onam, Vishu, Christmas and wedding meals feel special. This 24-piece fine porcelain set pairs a classic gold rim with delicate floral accents and includes serving platters for a complete festive table. Arranged against confirmed order — let us know your occasion and date.',
        technicalNotes:
          '24 pieces — dinner plates, side plates, bowls, serving platters and cups · Fine porcelain with gold-rim detail · Hand wash recommended to protect the rim · Arranged on order in 2–5 working days · Gift packing available on request · Price quoted for your chosen pattern and quantity',
        images: [
          {
            filename: 'festive-serving-set.jpg',
            alt: 'Floral porcelain plates with gold-rimmed cups, cutlery and festive table styling'
          }
        ]
      },
      {
        name: 'Stainless Steel Cutlery Set — 24 pcs',
        slug: 'stainless-steel-cutlery-set-24-pcs',
        grade: 'Food-grade stainless steel (SS 304)',
        dimensions: '24 pcs · 6 dinner spoons, 6 tea spoons, 6 forks, 6 knives',
        finish: 'Mirror polish',
        unit: 'set',
        indicativeRate: 1699,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 3,
        description:
          'A balanced, comfortable cutlery set for six — dinner spoons, tea spoons, forks and table knives in a mirror-polished finish that does not bend or rust. A practical housewarming or wedding gift that gets used every single day.',
        technicalNotes:
          '24 pieces — 6 dinner spoons, 6 tea spoons, 6 forks, 6 table knives · Food-grade SS 304 · Mirror-polished finish · Rust-resistant and dishwasher safe · Gift box included',
        images: [
          {
            filename: 'cutlery-set.jpg',
            alt: 'Stainless steel spoons, forks and table knives arranged in a cup'
          }
        ]
      }
    ]
  },
  {
    name: 'Small Appliances',
    slug: 'small-appliances',
    description: 'Mixer grinders, induction cooktops, blenders and everyday electric helpers.',
    sortOrder: 5,
    products: [
      {
        name: 'Preethi Zodiac Mixer Grinder — 750 W, 5 Jars',
        slug: 'preethi-zodiac-mixer-grinder-750w',
        grade: '750 W motor · 5 stainless steel jars',
        dimensions: '5 jars · 1.5 L Master Chef + 1.5 L, 1 L, 0.5 L, 0.3 L',
        finish: 'Black & champagne · Copper motor',
        unit: 'piece',
        indicativeRate: 7499,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: true,
        sortOrder: 1,
        description:
          'A do-everything kitchen machine for Indian cooking — wet grinding for idli and dosa batter, dry grinding for masalas, plus chutneys, shakes and atta. The 750 W copper-wound motor is built for daily use, and five jars cover everything from a small chutney to a full family batter.',
        technicalNotes:
          '750 W copper motor · 5 stainless steel jars with flow breakers · Master Chef jar for dry and wet grinding · Keep-in-touch technology for consistent performance · Overload protection · Genuine brand bill and service support',
        images: [
          {
            filename: 'mixer-grinder-shelf.jpg',
            alt: 'Preethi Zodiac and other mixer grinders on the showroom shelf at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Preethi Blue Leaf Mixer Grinder — 750 W, 3 Jars',
        slug: 'preethi-blue-leaf-mixer-grinder-750w',
        grade: '750 W motor · 3 stainless steel jars',
        dimensions: '3 jars · 1.5 L, 1 L, 0.4 L',
        finish: 'White & blue · Vacuum-cast motor',
        unit: 'piece',
        indicativeRate: 5490,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 2,
        description:
          'The dependable everyday mixer grinder for idli batter, chutneys, masalas and morning smoothies. Its vacuum-cast motor runs cool and quiet, and the three steel jars are sized for a small to mid-sized family. A best-seller in the store.',
        technicalNotes:
          '750 W vacuum-cast motor · 3 stainless steel jars with polycarbonate lids · Sharp SS blades for wet and dry grinding · Overload protector · Genuine brand bill · Service support through the brand',
        images: [
          {
            filename: 'mixer-grinder-close.jpg',
            alt: 'Preethi mixer grinder with stainless steel jars on the showroom shelf'
          }
        ]
      },
      {
        name: 'Induction Cooktop — 2000 W',
        slug: 'induction-cooktop-2000w',
        grade: '2000 W induction · Crystal glass top',
        dimensions: '2000 W · 29 × 36 cm',
        finish: 'Black crystal glass',
        unit: 'piece',
        indicativeRate: 2399,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 3,
        description:
          'A compact, fast-heating induction cooktop for small kitchens, hostels, offices and guests. The crystal glass surface wipes clean in seconds, and the touch panel gives you preset menus for curry, rice, dosa, chai and more. Pairs with any magnetic-base cookware.',
        technicalNotes:
          '2000 W with automatic voltage regulation · Crystal glass top with touch controls · 7–8 preset Indian cooking menus · Anti-magnetic wall and overheating protection · Works with induction-ready kadai, tawa and cookers · 1-year warranty',
        images: [
          {
            filename: 'induction-cooktop.jpg',
            alt: 'Induction cooktops arranged on the lower shelf at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Blender & Smoothie Maker — 600 W',
        slug: 'blender-smoothie-maker-600w',
        grade: '600 W motor · 1.5 L BPA-free jar',
        dimensions: '1.5 L jar · 600 W',
        finish: 'Brushed steel & black',
        unit: 'piece',
        indicativeRate: 2890,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 4,
        description:
          'From morning smoothies and milkshakes to purees, soups and lassi — this countertop blender handles it all. The stainless steel blades crush ice and fruit in seconds, and the sturdy 1.5 L jar is easy to pour, clean and store.',
        technicalNotes:
          '600 W motor with 2 speeds and pulse · Stainless steel blades · 1.5 L BPA-free jar with measuring cap · Crushes ice and frozen fruit · Non-slip feet · 2-year warranty',
        images: [
          {
            filename: 'blender.jpg',
            alt: 'Countertop blender with a jar of fresh fruit smoothie'
          }
        ]
      }
    ]
  },
  {
    name: 'Hotel & Catering Supplies',
    slug: 'hotel-catering-supplies',
    description: 'Commercial idli pots, steamers and heavy-duty vessels for hotels, caterers and canteens.',
    sortOrder: 6,
    products: [
      {
        name: 'Commercial Aluminium Idli Pot & Steamer — 5 L',
        slug: 'commercial-aluminium-idli-pot-5l',
        grade: 'Heavy-gauge aluminium',
        dimensions: '5 L · 2-tier · 12 idlis',
        finish: 'Matte silver',
        unit: 'piece',
        indicativeRate: 1850,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: true,
        sortOrder: 1,
        description:
          'Built for hotel and caterer kitchens that make idlis by the dozen. The heavy-gauge aluminium body heats quickly and evenly, while the tiers let you steam 12 idlis at a time. Also works for dhokla, momos and steamed vegetables.',
        technicalNotes:
          'Heavy-gauge aluminium body and lid · 2-tier design with idli plates (12 idlis per batch) · Sturdy side handles · Suitable for gas stoves and commercial kitchens · Hand wash and dry after use · Bulk quantities available on request',
        images: [
          {
            filename: 'commercial-aluminium-pot.jpg',
            alt: 'Commercial aluminium idli pots, idli plates and puttu kudam at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Commercial Stainless Steel Idli Pot — 4 Tier',
        slug: 'commercial-stainless-steel-idli-pot-4-tier',
        grade: 'Food-grade stainless steel',
        dimensions: '4 tier · 24 idlis · 32 cm',
        finish: 'Mirror polish',
        unit: 'piece',
        indicativeRate: 3250,
        showPrice: true,
        stockStatus: 'IN_STOCK',
        isFeatured: false,
        sortOrder: 2,
        description:
          'A tall four-tier idli steamer for caterers, canteens, hostels and restaurants. The food-grade stainless steel body is lightweight, rust-resistant and easy to sanitise, and four plates steam 24 idlis at a time — ideal for busy breakfast service.',
        technicalNotes:
          'Food-grade stainless steel body and lid · 4 idli plates (24 idlis per batch) · Riveted side handles for safe lifting · Works on gas and traditional steaming setups · Easy to sanitise for commercial use · Bulk pricing for hotels and caterers',
        images: [
          {
            filename: 'idli-pot.jpg',
            alt: 'Stainless steel idli pots and idli plates on display at NPS Metals Tower'
          }
        ]
      },
      {
        name: 'Stainless Steel Catering Hot Case — 3 Tier',
        slug: 'stainless-steel-catering-hot-case-3-tier',
        grade: 'Food-grade stainless steel',
        dimensions: '3 tier · 3 × 2.5 L compartments',
        finish: 'Mirror polish',
        unit: 'piece',
        indicativeRate: 3950,
        showPrice: true,
        stockStatus: 'ON_ORDER',
        isFeatured: false,
        sortOrder: 3,
        description:
          'Keeps rice, curries and rotis warm through the journey from kitchen to venue. Three stacked stainless steel compartments sit in an insulated outer frame — a dependable partner for weddings, houseboats, catering vans and canteen service.',
        technicalNotes:
          'Three food-grade SS compartments · Insulated body for extended heat retention · Sturdy carry handles and clasps · Arranged on order in 2–5 working days · Bulk pricing for caterers and hotels · Hand wash and dry after use'
      }
    ]
  }
];

async function main() {
  /* 1. Admin user (credentials from env) */
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@npsmetals.in').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'NpsMetals@Kakkanad#2026';
  if (adminPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash: hashPassword(adminPassword), name: 'NPS Metals Tower Admin' },
    create: { email: adminEmail, passwordHash: hashPassword(adminPassword), name: 'NPS Metals Tower Admin' }
  });
  console.log(`✔ Admin user ready: ${adminEmail}`);

  /* 2. Categories + products + product photos */
  const productIds: Record<string, string> = {};
  let imageCount = 0;
  for (const cat of CATEGORIES) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder, isActive: true },
      create: { name: cat.name, slug: cat.slug, description: cat.description, sortOrder: cat.sortOrder, isActive: true }
    });
    for (const p of cat.products) {
      const fields = {
        name: p.name,
        categoryId: category.id,
        grade: p.grade,
        dimensions: p.dimensions,
        finish: p.finish,
        unit: p.unit,
        indicativeRate: p.indicativeRate,
        showPrice: p.showPrice,
        stockStatus: p.stockStatus,
        description: p.description,
        technicalNotes: p.technicalNotes,
        isActive: true,
        isFeatured: p.isFeatured,
        sortOrder: p.sortOrder
      };
      const product = await prisma.product.upsert({
        where: { slug: p.slug },
        update: fields,
        create: { ...fields, slug: p.slug }
      });
      productIds[p.slug] = product.id;

      /* Keep the seeded photo set in sync (idempotent re-seeds). */
      await prisma.productImage.deleteMany({ where: { productId: product.id } });
      if (p.images?.length) {
        await prisma.productImage.createMany({
          data: p.images.map((img, index) => ({
            productId: product.id,
            filename: img.filename,
            alt: img.alt,
            sortOrder: index
          }))
        });
        imageCount += p.images.length;
      }
    }
  }
  console.log(`✔ Seeded ${CATEGORIES.length} categories, ${Object.keys(productIds).length} products and ${imageCount} product photos`);

  /* 3. Site settings (create once — never overwrite edits made in /admin/settings) */
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: 'NPS Metals Tower',
      tagline: 'Kitchenware, cookware & kitchen essentials — Kakkanad, Kochi',
      address: 'Mavelipuram Rd, Mavelipuram, Thrikkakara, Edappally, Kakkanad, Keralam 682030, India',
      phone: '+91 90742 27563',
      whatsapp: '919074227563',
      email: 'sales@npsmetals.in',
      gstin: '32ABCDE1234F1Z5',
      businessHours: 'Mon–Sat: 8:00 AM – 8:00 PM\nSunday: 8:00 AM – 7:00 PM',
      announcementText:
        'Festive cookware sets & combo offers in store — bulk orders for hotels, caterers & events on WhatsApp.',
      announcementActive: true
    }
  });
  console.log('✔ Site settings ready');

  /* 4. Sample inquiries (only when the table is empty) */
  if ((await prisma.inquiry.count()) === 0) {
    const now = Date.now();
    const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000);
    await prisma.inquiry.createMany({
      data: [
        {
          name: 'Rajesh Kumar',
          company: 'Thrikkakara Caterers',
          phone: '9847012345',
          email: 'rajesh@thrikkakaracaterers.in',
          city: 'Kochi',
          productId: productIds['commercial-aluminium-idli-pot-5l'] || null,
          productName: 'Commercial Aluminium Idli Pot & Steamer — 5 L',
          grade: 'Heavy-gauge aluminium',
          dimensions: '5 L · 2-tier · 12 idlis',
          quantity: '6 pieces',
          message:
            'We run a breakfast counter in Thrikkakara and need 6 idli pots before the weekend. Please share your best bulk rate and delivery to our kitchen.',
          source: 'PRODUCT_PAGE',
          status: 'NEW',
          createdAt: hoursAgo(5)
        },
        {
          name: 'Fathima Rasheed',
          company: 'Edappally Home Bakers',
          phone: '9895567812',
          email: 'fathima@edappallyhomebakers.co',
          city: 'Ernakulam',
          productId: productIds['preethi-zodiac-mixer-grinder-750w'] || null,
          productName: 'Preethi Zodiac Mixer Grinder — 750 W, 5 Jars',
          grade: '750 W motor · 5 stainless steel jars',
          dimensions: '5 jars · 1.5 L Master Chef + 1.5 L, 1 L, 0.5 L, 0.3 L',
          quantity: '2 pieces',
          message:
            'Looking for two Preethi Zodiac mixer grinders for our bakery kitchen. Are they in stock today, and do you offer a GST invoice?',
          source: 'PRODUCT_PAGE',
          status: 'CONTACTED',
          adminNotes: 'Called on phone — reserved 2 units at the store counter, pickup tomorrow.',
          createdAt: hoursAgo(30)
        },
        {
          name: 'Vinod Menon',
          company: 'Menon Residency, Kakkanad',
          phone: '9744455661',
          email: null,
          city: 'Kakkanad',
          productId: null,
          productName: null,
          grade: 'Stainless steel / ceramic',
          dimensions: 'Dinner sets, cutlery and storage containers',
          quantity: '25 sets',
          message:
            'We are setting up a 20-room service apartment near Infopark and need dinner sets, cutlery, tumblers and storage containers in bulk. Please quote with delivery to Kakkanad.',
          source: 'CONTACT_PAGE',
          status: 'QUOTED',
          adminNotes: 'Quotation NPS-QT-2291 shared on WhatsApp. Awaiting confirmation by Friday.',
          createdAt: hoursAgo(76)
        }
      ]
    });
    console.log('✔ Seeded 3 sample inquiries');
  } else {
    console.log('• Inquiries already present — skipped sample inquiries');
  }
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
