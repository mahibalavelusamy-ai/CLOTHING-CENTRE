import { ClothingItem, Department, Size, ColorOption, SizeStock } from '../types';
import { DEPARTMENT_CONFIG } from './catalogConfig';
import rawCatalogue from './catalogue.json';

interface RawCatalogueItem {
  id: string;
  name: string;
  department: string;
  category: string;
  colour?: string;
  image: string;
  price?: number | null;
  originalPrice?: number | null;
  sizes?: Record<string, number> | null;
  fabric?: string | null;
  occasion?: string | null;
}

const COLOR_NAME_TO_HEX: Record<string, string> = {
  cream: '#FFFDD0',
  black: '#1C1D21',
  brown: '#8B4513',
  navy: '#000080',
  grey: '#808080',
  purple: '#800080',
  pink: '#FFC0CB',
  white: '#FFFFFF',
  teal: '#008080',
  rust: '#B7410E',
  taupe: '#483C32',
  aqua: '#00FFFF',
  magenta: '#FF00FF',
  lavender: '#E6E6FA',
  red: '#FF0000',
  blue: '#0000FF',
  yellow: '#FFFF00',
  green: '#008000',
  orange: '#FFA500',
  maroon: '#800000',
};

function getSwatchHex(colour?: string): string {
  if (!colour) return '#999999';
  const key = colour.toLowerCase().trim();
  return COLOR_NAME_TO_HEX[key] || '#999999';
}

/**
 * Fallback inventory loaded directly from src/data/catalogue.json.
 * Used when Firestore has no products.
 */
export const INITIAL_CLOTHING_ITEMS: ClothingItem[] = (rawCatalogue as RawCatalogueItem[]).map((entry) => {
  const dept = entry.department as Exclude<Department, 'all'>;
  const deptSizes: Size[] = DEPARTMENT_CONFIG[dept]?.sizes || ['S', 'M', 'L', 'XL', '2XL', '3XL'];

  const sizes: SizeStock[] = deptSizes.map((s) => ({
    size: s,
    stock: entry.sizes && typeof entry.sizes === 'object' && entry.sizes[s] ? Number(entry.sizes[s]) : 0,
  }));

  const inStockTotal = sizes.reduce((sum, s) => sum + s.stock, 0);

  const colors: ColorOption[] = [
    {
      name: entry.colour || 'Standard',
      hex: getSwatchHex(entry.colour),
    },
  ];

  return {
    id: entry.id,
    sku: entry.id.toUpperCase(),
    name: entry.name,
    department: entry.department as Department,
    category: entry.category,
    price: entry.price ?? 0,
    originalPrice: entry.originalPrice ?? undefined,
    colors,
    sizes,
    images: entry.image ? [entry.image] : [],
    description: '',
    fabric: '',
    careGuide: '',
    rating: 0,
    reviewCount: 0,
    tags: [],
    inStockTotal,
    barcode: '',
  };
});

/**
 * Image registry mapped from real catalogue items.
 */
export const STOCK_ITEM_IMAGES: Record<string, string[]> = INITIAL_CLOTHING_ITEMS.reduce((acc, item) => {
  acc[item.id] = item.images;
  return acc;
}, {} as Record<string, string[]>);

/**
 * Ensures item has rich imagery without using external stock-photo links.
 */
export function ensureItemImages(item: ClothingItem): ClothingItem {
  if (item.images && item.images.length > 0 && item.images.some((img) => img && img.trim() !== '')) {
    return item;
  }
  const fallback = STOCK_ITEM_IMAGES[item.id];
  if (fallback && fallback.length > 0) {
    return { ...item, images: fallback };
  }
  return item;
}

export const STORE_CENTRE_INFO = {
  name: 'Yaazh Boutique',
  tamilName: 'யாழ் ஆடைகள் மையம்',
  tagline: 'Oddanchatram, Tamil Nadu',
  address: 'MR Complex, Near Bus Stand, Kallimandayam Main Road, Oddanchatram, Dindigul District, Tamil Nadu 624616, India',
  hours: 'Mon - Sun: 9:30 AM - 9:00 PM (IST)',
  phone: '+91 95978 33982',
  phone2: '+91 90478 54136',
  whatsapp: '919597833982',
  upiId: '9597833982@upi',
  gstin: '33AADFY9832K1ZP',
  state: 'Tamil Nadu',
  stateCode: '33',
  instagram: 'yaazh_botique',
  facebook: 'yaazhbotique',
};

export const COUPONS: Record<string, { percent: number; minOrder: number; description: string }> = {
  YAAZH10: { percent: 10, minOrder: 1500, description: '10% OFF on orders above ₹1,500' },
  WELCOME10: { percent: 10, minOrder: 999, description: '10% OFF on your first purchase' },
};
