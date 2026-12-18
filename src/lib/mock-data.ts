import { Tenant, Category, Product } from '@/types/storefront';

export const mockTenants: Record<string, Tenant> = {
  'meridian-supply': {
    slug: 'meridian-supply',
    name: 'Meridian Supply',
    tagline: 'Everyday essentials & modern equipment',
    description:
      'Thoughtfully engineered goods designed for endurance, utility, and daily purpose. Balanced tools and garments crafted for work and life.',
    logoText: 'MERIDIAN',
    accentColor: '#A84323', // Expressive warm terracotta / burnt sienna
    accentForeground: '#FFFFFF',
    secondaryColor: '#E89D52', // Warm amber ochre
    heroHeadline: 'EQUIPMENT FOR LIFE IN MOTION.',
    heroSubheadline:
      'Engineered essentials built for daily purpose, physical endurance, and tactile clarity.',
    heroImage:
      'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=1600&auto=format&fit=crop',
    campaignBadge: 'COLLECTION 04',
    campaignTitle: 'Designed for transit. Engineered for focus.',
    campaignDescription:
      'Tested across changing seasons and relentless daily commutes. Our latest hardware combines high-density ballistic textiles with custom biocellulose acoustic drivers.',
    campaignImage:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1200&auto=format&fit=crop',
    currency: {
      symbol: '$',
      code: 'USD',
    },
    contact: {
      phone: '+46 8 123 4567',
      whatsappNumber: '4681234567',
      email: 'hello@meridiansupply.co',
      address: '42 St. Eriksplan, 113 32 Stockholm, Sweden',
      hours: 'Mon – Fri: 10:00 – 18:00 | Sat: 11:00 – 16:00',
    },
    socials: {
      instagram: 'meridiansupply',
      x: 'meridiansupply',
      website: 'https://meridiansupply.co',
    },
    settings: {
      showPrices: true,
      showStockStatus: true,
      whatsappMessageTemplate:
        'Hi Meridian Supply, I would like to order: {product} {variant} ({price}). Could you confirm availability and order details?',
    },
  },
  'pulse-gear': {
    slug: 'pulse-gear',
    name: 'Pulse Gear',
    tagline: 'Precision electronics & portable audio',
    description:
      'High-performance personal audio, desktop equipment, and portable power systems for mobile professionals and creators.',
    logoText: 'PULSE',
    accentColor: '#1D4ED8', // Electric Cobalt / Klein Blue
    accentForeground: '#FFFFFF',
    secondaryColor: '#38BDF8', // Cyan Ice
    heroHeadline: 'NEXT-GEN ACOUSTICS & POWER.',
    heroSubheadline:
      'Planar drivers, ultra-dense GaN silicon, and CNC aluminum desktop peripherals.',
    heroImage:
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=1600&auto=format&fit=crop',
    campaignBadge: 'STUDIO EDITION',
    campaignTitle: 'Zero distortion. Instant power delivery.',
    campaignDescription:
      'Engineered for mobile producers and demanding professionals who require studio-grade acoustic reproduction and rapid power on location.',
    campaignImage:
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?q=80&w=1200&auto=format&fit=crop',
    currency: {
      symbol: '€',
      code: 'EUR',
    },
    contact: {
      phone: '+49 30 987654',
      whatsappNumber: '4930987654',
      email: 'orders@pulsegear.de',
      address: 'Oranienstraße 140, 10969 Berlin, Germany',
      hours: 'Mon – Sat: 11:00 – 19:00',
    },
    socials: {
      instagram: 'pulsegear.audio',
      x: 'pulsegear',
    },
    settings: {
      showPrices: true,
      showStockStatus: true,
      whatsappMessageTemplate:
        'Hello Pulse Gear! I am interested in purchasing {product} {variant} ({price}). Please send payment and shipping details.',
    },
  },
};

export const mockCategories: Record<string, Category[]> = {
  'meridian-supply': [
    {
      id: 'cat-audio',
      slug: 'audio-tech',
      name: 'Audio & Tech',
      description: 'Precision acoustics and understated electronic tools for deep focus.',
      imageUrl:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
      colorTint: '#E8E4DC',
      productCount: 2,
    },
    {
      id: 'cat-apparel',
      slug: 'apparel',
      name: 'Apparel & Uniform',
      description: 'Hard-wearing natural fabrics structured for comfort and repeated use.',
      imageUrl:
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop',
      colorTint: '#E3D7CD',
      productCount: 2,
    },
    {
      id: 'cat-bags',
      slug: 'bags-carry',
      name: 'Bags & Carry',
      description: 'Water-repellent commuter packs, pouches, and durable carry accessories.',
      imageUrl:
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop',
      colorTint: '#DDE4DF',
      productCount: 2,
    },
    {
      id: 'cat-desk',
      slug: 'desk-objects',
      name: 'Desk & Objects',
      description: 'Tangible essentials designed to create calm and intentional workspaces.',
      imageUrl:
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop',
      colorTint: '#E4DDD4',
      productCount: 2,
    },
  ],
  'pulse-gear': [
    {
      id: 'pg-cat-headphones',
      slug: 'headphones',
      name: 'Headphones & IEMs',
      description: 'Acoustic fidelity with active isolation for studio and transit.',
      imageUrl:
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800&auto=format&fit=crop',
      colorTint: '#DBEAFE',
      productCount: 2,
    },
    {
      id: 'pg-cat-desk',
      slug: 'desk-peripherals',
      name: 'Desk Peripherals',
      description: 'Ergonomic input devices and aluminum stands.',
      imageUrl:
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800&auto=format&fit=crop',
      colorTint: '#E0E7FF',
      productCount: 2,
    },
  ],
};

export const mockProducts: Record<string, Product[]> = {
  'meridian-supply': [
    {
      id: 'prod-1',
      slug: 'over-ear-anc-headphones',
      name: 'Meridian Studio ANC Headphones',
      tagline: 'Active noise cancellation with 40h continuous battery life',
      description:
        'Engineered for clarity and silence. Custom 40mm biocellulose drivers deliver natural, balanced frequency response without synthetic bass boost. Features tactile aluminum dials, memory-foam ear cushions, and USB-C ultra-fast charging.',
      price: 280,
      compareAtPrice: 320,
      stockStatus: 'in_stock',
      categoryId: 'cat-audio',
      categoryName: 'Audio & Tech',
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop',
          alt: 'Meridian Studio ANC Headphones in Matte Graphite',
        },
        {
          url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=1000&auto=format&fit=crop',
          alt: 'Headphones angled profile view',
        },
        {
          url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=1000&auto=format&fit=crop',
          alt: 'Headphones folded in protective case',
        },
      ],
      variants: [
        {
          id: 'color',
          name: 'Color Finish',
          options: ['Matte Graphite', 'Soft Sand', 'Lunar Silver'],
        },
      ],
      specs: [
        { label: 'Acoustic Driver', value: '40mm custom bio-cellulose diaphragm' },
        { label: 'Battery Life', value: '40 hours (ANC On), 55 hours (ANC Off)' },
        { label: 'Weight', value: '254 grams' },
        { label: 'Connectivity', value: 'Bluetooth 5.3 & 3.5mm analog bypass' },
        { label: 'Warranty', value: '2 Years Manufacturer Warranty' },
      ],
    },
    {
      id: 'prod-2',
      slug: 'field-commuter-backpack-22l',
      name: 'Field Commuter Backpack 22L',
      tagline: 'Water-repellent weatherproof rolltop with dedicated 16-inch laptop pocket',
      description:
        'Constructed from 840D recycled ballistic nylon with a PU water-resistant exterior coating. Features an ergonomic airflow back-panel, quick-access magnetic sternum clasp, and padded suspension pocket for tech gear.',
      price: 145,
      compareAtPrice: null,
      stockStatus: 'low_stock',
      categoryId: 'cat-bags',
      categoryName: 'Bags & Carry',
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=1000&auto=format&fit=crop',
          alt: 'Field Commuter Backpack front view',
        },
        {
          url: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?q=80&w=1000&auto=format&fit=crop',
          alt: 'Field backpack detail and buckles',
        },
      ],
      variants: [
        {
          id: 'color',
          name: 'Fabric Color',
          options: ['Obsidian Black', 'Washed Olive', 'Raw Storm Gray'],
        },
      ],
      specs: [
        { label: 'Capacity', value: '22 Liters expandable to 26L' },
        { label: 'Material', value: '840D recycled ballistic nylon with DWR finish' },
        { label: 'Laptop Sleeve', value: 'Fits up to 16-inch MacBook Pro' },
        { label: 'Hardware', value: 'Fidlock V-buckle magnetic fasteners' },
      ],
    },
    {
      id: 'prod-3',
      slug: 'heavyweight-boxy-cotton-tee',
      name: 'Heavyweight Boxy Cotton Tee',
      tagline: '280 GSM combed organic cotton with relaxed drop-shoulder cut',
      description:
        'A substantial daily uniform staple that retains its structure through hundreds of washes. Garment-dyed for a soft, broken-in hand feel without shrinkage.',
      price: 55,
      compareAtPrice: null,
      stockStatus: 'in_stock',
      categoryId: 'cat-apparel',
      categoryName: 'Apparel & Uniform',
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop',
          alt: 'Heavyweight Boxy Cotton Tee in Chalk White',
        },
        {
          url: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1000&auto=format&fit=crop',
          alt: 'Tee fit profile on model',
        },
      ],
      variants: [
        {
          id: 'size',
          name: 'Size',
          options: ['Small', 'Medium', 'Large', 'X-Large'],
        },
        {
          id: 'color',
          name: 'Color',
          options: ['Chalk White', 'Washed Charcoal', 'Deep Navy'],
        },
      ],
      specs: [
        { label: 'Weight', value: '280 GSM (8.25 oz)' },
        { label: 'Composition', value: '100% GOTS Certified Organic Cotton' },
        { label: 'Origin', value: 'Knit & Sewn in Barcelos, Portugal' },
        { label: 'Care', value: 'Machine wash cold, line dry recommended' },
      ],
    },
    {
      id: 'prod-4',
      slug: 'modular-aluminum-task-lamp',
      name: 'Modular Aluminum Task Lamp',
      tagline: 'Precision counter-balanced arm with 3000K warm diffused LED',
      description:
        'Milled from 6063 aerospace-grade aluminum. Employs friction joints that hold position smoothly without external springs. Warm high-CRI light reduces eye strain during focused evening work.',
      price: 190,
      compareAtPrice: 220,
      stockStatus: 'in_stock',
      categoryId: 'cat-desk',
      categoryName: 'Desk & Objects',
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=1000&auto=format&fit=crop',
          alt: 'Modular Aluminum Task Lamp lit on desk',
        },
        {
          url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?q=80&w=1000&auto=format&fit=crop',
          alt: 'Lamp base and joint details',
        },
      ],
      variants: [
        {
          id: 'finish',
          name: 'Anodized Finish',
          options: ['Space Gray', 'Raw Silver', 'Matte Black'],
        },
      ],
      specs: [
        { label: 'Light Engine', value: 'CRI 97+ High-fidelity LED array' },
        { label: 'Color Temperature', value: '3000K Warm White with continuous dimming' },
        { label: 'Power Consumption', value: '9W max at full brightness' },
        { label: 'Reach', value: '68 cm articulated arm radius' },
      ],
    },
    {
      id: 'prod-5',
      slug: 'insulated-vacuum-flask-750ml',
      name: 'Insulated Vacuum Flask 750ml',
      tagline: 'Double-walled stainless steel keeping drinks cold 24h or hot 12h',
      description:
        'A resilient cylinder with zero condensation. Made with 18/8 food-grade stainless steel with an electro-polished interior that resists taste retention. Cap includes integrated carry loop and silicone seal.',
      price: 42,
      compareAtPrice: null,
      stockStatus: 'in_stock',
      categoryId: 'cat-desk',
      categoryName: 'Desk & Objects',
      featured: false,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=1000&auto=format&fit=crop',
          alt: 'Insulated Stainless Steel Flask in matte finish',
        },
      ],
      variants: [
        {
          id: 'color',
          name: 'Exterior Coat',
          options: ['Raw Stainless', 'Stone Gray', 'Forest Sage'],
        },
      ],
      specs: [
        { label: 'Capacity', value: '750ml (25.3 fl oz)' },
        { label: 'Thermal Retention', value: '24h Cold / 12h Hot' },
        { label: 'Lid', value: 'Leakproof insulated twist cap' },
      ],
    },
    {
      id: 'prod-6',
      slug: 'low-profile-mechanical-keyboard',
      name: 'Studio Low-Profile Mechanical Keyboard',
      tagline: 'Ultra-thin CNC aluminum chassis with hot-swappable switches',
      description:
        'Built for fast, quiet typing in shared office and studio environments. Connects across 3 Bluetooth devices plus 2.4GHz RF and wired USB-C mode.',
      price: 165,
      compareAtPrice: null,
      stockStatus: 'sold_out',
      categoryId: 'cat-audio',
      categoryName: 'Audio & Tech',
      featured: false,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=1000&auto=format&fit=crop',
          alt: 'Low profile mechanical keyboard on desk',
        },
      ],
      variants: [
        {
          id: 'switch',
          name: 'Switch Type',
          options: ['Linear Red (Silent)', 'Tactile Brown (Subtle Bump)'],
        },
      ],
      specs: [
        { label: 'Layout', value: '75% Compact (84 keys)' },
        { label: 'Chassis', value: 'CNC Machined Anodized 6061 Aluminum' },
        { label: 'Battery', value: '4000mAh rechargeable Li-ion' },
      ],
    },
    {
      id: 'prod-7',
      slug: 'custom-tailored-overshirt',
      name: 'Custom Wool-Blend Utility Overshirt',
      tagline: 'Made to measure with Italian Melton wool and horn buttons',
      description:
        'Individually constructed for each customer according to personal shoulder, chest, and sleeve dimensions. Inquire directly on WhatsApp to submit measurements and discuss custom fabric weights.',
      price: null,
      compareAtPrice: null,
      stockStatus: 'made_to_order',
      categoryId: 'cat-apparel',
      categoryName: 'Apparel & Uniform',
      featured: false,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1000&auto=format&fit=crop',
          alt: 'Wool utility overshirt hanging against minimal wall',
        },
      ],
      variants: [
        {
          id: 'weight',
          name: 'Wool Weight',
          options: ['Midweight 340 GSM', 'Heavy Melton 480 GSM'],
        },
      ],
      specs: [
        { label: 'Production Time', value: '10–14 business days from confirmation' },
        { label: 'Material', value: '80% Virgin Wool, 20% Recycled Polyamide' },
        { label: 'Hardware', value: 'Natural Corozo Nut buttons' },
      ],
    },
    {
      id: 'prod-8',
      slug: 'leather-zip-folio-portfolio',
      name: 'Slim Leather Zip Folio',
      tagline: 'Full-grain vegetable-tanned leather organizer for tablet and notebook',
      description:
        'A clean protective sleeve that patinas beautifully with daily handling. Features interior slots for stylus, business cards, and passport.',
      price: 88,
      compareAtPrice: 110,
      stockStatus: 'in_stock',
      categoryId: 'cat-bags',
      categoryName: 'Bags & Carry',
      featured: false,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1000&auto=format&fit=crop',
          alt: 'Slim Leather Zip Folio on tabletop',
        },
      ],
      variants: [
        {
          id: 'color',
          name: 'Leather Tone',
          options: ['Natural Tan', 'Espresso Dark Brown', 'Pitch Black'],
        },
      ],
      specs: [
        { label: 'Leather', value: 'Certified Tuscan Vegetable-Tanned Cowhide' },
        { label: 'Closure', value: 'YKK Excella polished metal zipper' },
        { label: 'Compatibility', value: 'Fits iPad Pro 11-inch / A5 Notebooks' },
      ],
    },
  ],
  'pulse-gear': [
    {
      id: 'pg-1',
      slug: 'pulse-true-wireless-earbuds',
      name: 'Pulse Pro Wireless Earbuds',
      tagline: 'Audiophile planar magnetic drivers in a compact IPX5 casing',
      description:
        'Planar magnetic clarity in true wireless form factor. Low latency mode for gaming and video editing, accompanied by inductive fast-charging pod.',
      price: 199,
      compareAtPrice: null,
      stockStatus: 'in_stock',
      categoryId: 'pg-cat-headphones',
      categoryName: 'Headphones & IEMs',
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=1000&auto=format&fit=crop',
          alt: 'Pulse Pro Wireless Earbuds in charging case',
        },
      ],
      variants: [
        {
          id: 'color',
          name: 'Color',
          options: ['Stealth Black', 'Glacier White'],
        },
      ],
      specs: [
        { label: 'Driver', value: '11mm Planar Magnetic' },
        { label: 'Battery', value: '8h buds / 32h total with case' },
        { label: 'Water Resistance', value: 'IPX5 sweat and splash resistance' },
      ],
    },
    {
      id: 'pg-2',
      slug: '65w-gan-portable-charger',
      name: 'Pulse 65W GaN Travel Adapter',
      tagline: 'Pocket-sized high efficiency dual USB-C charger',
      description:
        'Gallium Nitride architecture provides rapid power delivery for MacBook, tablets, and phones simultaneously without heating.',
      price: 49,
      compareAtPrice: 59,
      stockStatus: 'in_stock',
      categoryId: 'pg-cat-desk',
      categoryName: 'Desk Peripherals',
      featured: true,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?q=80&w=1000&auto=format&fit=crop',
          alt: 'GaN compact travel wall charger',
        },
      ],
      variants: [
        {
          id: 'plug',
          name: 'Plug Standard',
          options: ['EU 2-Pin', 'UK 3-Pin', 'US Foldable'],
        },
      ],
      specs: [
        { label: 'Total Output', value: '65W Max Power Delivery 3.0' },
        { label: 'Ports', value: '2x USB-C, 1x USB-A' },
        { label: 'Weight', value: '98 grams' },
      ],
    },
  ],
};

// Data retrieval helper functions
export function getTenant(slug: string): Tenant | null {
  return mockTenants[slug] || null;
}

export function getCategories(tenantSlug: string): Category[] {
  return mockCategories[tenantSlug] || [];
}

export function getCategoryBySlug(tenantSlug: string, categorySlug: string): Category | null {
  const categories = getCategories(tenantSlug);
  return categories.find((c) => c.slug === categorySlug) || null;
}

export function getProducts(
  tenantSlug: string,
  options?: {
    categoryId?: string;
    search?: string;
    stockStatus?: string;
    featured?: boolean;
    sort?: 'featured' | 'price-asc' | 'price-desc' | 'name-asc';
  }
): Product[] {
  let products = mockProducts[tenantSlug] || [];

  if (!options) return products;

  if (options.featured !== undefined) {
    products = products.filter((p) => p.featured === options.featured);
  }

  if (options.categoryId) {
    products = products.filter((p) => p.categoryId === options.categoryId);
  }

  if (options.stockStatus) {
    products = products.filter((p) => p.stockStatus === options.stockStatus);
  }

  if (options.search) {
    const query = options.search.toLowerCase().trim();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.categoryName.toLowerCase().includes(query)
    );
  }

  if (options.sort) {
    products = [...products];
    if (options.sort === 'price-asc') {
      products.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
    } else if (options.sort === 'price-desc') {
      products.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    } else if (options.sort === 'name-asc') {
      products.sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  return products;
}

export function getProduct(tenantSlug: string, productSlug: string): Product | null {
  const products = mockProducts[tenantSlug] || [];
  return products.find((p) => p.slug === productSlug) || null;
}
