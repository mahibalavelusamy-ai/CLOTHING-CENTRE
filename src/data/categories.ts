import { Department } from '../types';

export interface CategoryTile {
  id: string;
  label: string;
  department: Department;
  category: string;
  image?: string;
  tint: string;
}

export const CATEGORY_TILES: CategoryTile[] = [
  // Kurtis (Real Shop Collection)
  {
    id: 'kurtis-straight',
    label: 'Straight Kurtis',
    department: 'kurtis',
    category: 'Straight Kurtis',
    image: '/products/kurtis/yb-k01-kurti-cream-teal-pink-watercolour-floral.jpg',
    tint: '#F5ECE1',
  },
  {
    id: 'kurtis-sets',
    label: 'Kurti Sets',
    department: 'kurtis',
    category: 'Kurti Sets',
    image: '/products/kurtis/yb-k12-kurti-set-cream-teal-green-floral.jpg',
    tint: '#E8F8F5',
  },
  {
    id: 'kurtis-flared',
    label: 'Flared Kurtis',
    department: 'kurtis',
    category: 'Flared Kurtis',
    image: '/products/kurtis/yb-k16-flared-kurti-aqua-tie-dye-gold-lines.jpg',
    tint: '#FEF9E7',
  },

  // Sarees
  {
    id: 'sarees-handloom',
    label: 'Handloom Sarees',
    department: 'sarees',
    category: 'Handloom Sarees',
    image: undefined,
    tint: '#FDEEE9',
  },
  {
    id: 'sarees-silk-blend',
    label: 'Silk Blend Sarees',
    department: 'sarees',
    category: 'Silk Blend Sarees',
    image: undefined,
    tint: '#F9EBEA',
  },
  {
    id: 'sarees-cotton',
    label: 'Cotton Sarees',
    department: 'sarees',
    category: 'Cotton Sarees',
    image: undefined,
    tint: '#EAF2F8',
  },

  // Blouses & Crop Tops
  {
    id: 'blouses-crop-tops',
    label: 'Cotton Crop Tops',
    department: 'blouses',
    category: 'Crop Tops',
    image: '/products/crop-tops/crop-top-mustard-leaf.jpg',
    tint: '#FEF9E7',
  },
  {
    id: 'blouses-block-printed',
    label: 'Block Printed Blouses',
    department: 'blouses',
    category: 'Block Printed Blouses',
    image: '/products/crop-tops/crop-top-blue-chevron.jpg',
    tint: '#E8F8F5',
  },
  {
    id: 'blouses-readymade',
    label: 'Readymade Blouses',
    department: 'blouses',
    category: 'Readymade Blouses',
    image: undefined,
    tint: '#FEF9E7',
  },

  // Co-ords
  {
    id: 'coords-sets',
    label: 'Co-ord Sets',
    department: 'coords',
    category: 'Co-ord Sets',
    image: undefined,
    tint: '#F4ECF7',
  },

  // Salwar Materials
  {
    id: 'salwar-materials',
    label: 'Salwar Materials',
    department: 'salwar',
    category: 'Salwar Materials',
    image: undefined,
    tint: '#FDEDEC',
  },

  // Lounge Wear
  {
    id: 'lounge-sets',
    label: 'Lounge Sets',
    department: 'lounge',
    category: 'Lounge Sets',
    image: undefined,
    tint: '#EBF5FB',
  },

  // Decor & Crafts
  {
    id: 'decor-crafts',
    label: 'Craft Items',
    department: 'decor',
    category: 'Craft Items',
    image: undefined,
    tint: '#E8F6F3',
  },
  {
    id: 'decor-plates',
    label: 'Decorated Plates',
    department: 'decor',
    category: 'Decorated Plates',
    image: undefined,
    tint: '#FEF5E7',
  },
];
