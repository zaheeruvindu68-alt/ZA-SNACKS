import { ContactSettings, MenuItem } from '../types';

export const BRAND_POSTER_IMAGE = '/assets/aistudio/image_82c14a72.png';
export const HERO_SPREAD_IMAGE = '/src/assets/images/hero_za_snacks_spread_1796809819336.jpg';

export const PRESET_FOOD_IMAGES = [
  {
    label: 'Chicken Rotti',
    url: '/src/assets/images/menu_chicken_rotti_1796809819330.jpg',
  },
  {
    label: 'Chicken Pattie',
    url: '/src/assets/images/menu_chicken_pattie_1796809819333.jpg',
  },
  {
    label: 'Chicken Cutlets',
    url: '/src/assets/images/menu_chicken_cutlets_1796809819114.jpg',
  },
  {
    label: 'ZA SNACKS Platter',
    url: '/src/assets/images/hero_za_snacks_spread_1796809819336.jpg',
  },
];

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: 'chicken-rotti',
    name: 'Chicken Rotti',
    description:
      'Golden griddle-folded flatbread stuffed with slow-spiced shredded chicken, aromatic herbs, and crisp red onion.',
    priceBhd: 0.3,
    unit: '1 piece',
    imageUrl: '/src/assets/images/menu_chicken_rotti_1796809819330.jpg',
    category: 'Savory Snacks',
    available: true,
    sortOrder: 1,
  },
  {
    id: 'chicken-pattie',
    name: 'Chicken Pattie',
    description:
      'Flaky half-moon baked pastry with hand-crimped edges, generously filled with savory peppered chicken and herbs.',
    priceBhd: 0.3,
    unit: '1 piece',
    imageUrl: '/src/assets/images/menu_chicken_pattie_1796809819333.jpg',
    category: 'Savory Snacks',
    available: true,
    sortOrder: 2,
  },
  {
    id: 'chicken-cutlets',
    name: 'Chicken Cutlets',
    description:
      'Crunchy golden-breaded heart-shaped chicken cutlets seasoned with roasted spices and served fresh for dipping.',
    priceBhd: 0.3,
    unit: '1 piece',
    imageUrl: '/src/assets/images/menu_chicken_cutlets_1796809819114.jpg',
    category: 'Savory Snacks',
    available: true,
    sortOrder: 3,
  },
];

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  businessName: 'ZA SNACKS',
  tagline: 'Freshly Crafted Savory Chicken Snacks in Bahrain',
  phoneNumber: '+973 3900 1234',
  whatsappNumber: '+973 3900 1234',
  email: 'orders@zasnacks.bh',
  address: 'Manama, Kingdom of Bahrain',
  openingHours: 'Daily · 10:00 AM – 11:00 PM',
  menuSeeded: false,
};
