import type { ConversionFormat } from '../components/conversion/types';

export const IMAGE_FORMAT: ConversionFormat = {
  name: 'Image',
  extension: 'jpg',
  icon: '/icons/image.svg',
  color: '#FF6B35',
  subLabel: 'JPEG, PNG, WebP, AVIF',
};

export const MAX_IMAGE_CROP_BYTES = 50 * 1024 * 1024; // 50 MB

export const ACCEPTED_CROP_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
];

export interface CropPreset {
  id: string;
  name: string;
  ratio: number | null;
  description: string;
}

export const CROP_ASPECT_PRESETS: CropPreset[] = [
  { id: 'free', name: 'Libre', ratio: null, description: 'Recadrage libre personnalisé' },
  { id: '1-1', name: '1:1 Carré', ratio: 1, description: 'Instagram Post / Photo de profil' },
  { id: '4-5', name: '4:5 Portrait', ratio: 4 / 5, description: 'Instagram Feed Portrait' },
  { id: '16-9', name: '16:9 Paysage', ratio: 16 / 9, description: 'YouTube / Écran / TV' },
  { id: '9-16', name: '9:16 Story', ratio: 9 / 16, description: 'TikTok / Reels / Shorts' },
  { id: '4-3', name: '4:3 Standard', ratio: 4 / 3, description: 'Format photo / iPad' },
  { id: '3-2', name: '3:2 Reflex', ratio: 3 / 2, description: 'Format reflex 35mm' },
];

export interface AspectPreset {
  id: string;
  name: string;
  sub?: string;
  ratio: number | null;
}

export const getAspectPresets = (isFr: boolean): AspectPreset[] => [
  { id: 'free', name: isFr ? 'Libre' : 'Free', sub: isFr ? 'Personnalisé' : 'Custom', ratio: null },
  { id: '1-1', name: '1:1', sub: isFr ? 'Carré' : 'Square', ratio: 1 },
  { id: '16-9', name: '16:9', sub: isFr ? 'Paysage' : 'Landscape', ratio: 16 / 9 },
  { id: '9-16', name: '9:16', sub: 'Story', ratio: 9 / 16 },
  { id: '4-5', name: '4:5', sub: 'Portrait', ratio: 4 / 5 },
  { id: '4-3', name: '4:3', sub: 'Standard', ratio: 4 / 3 },
  { id: '3-2', name: '3:2', sub: isFr ? 'Reflex' : 'Classic', ratio: 3 / 2 },
  { id: '2-3', name: '2:3', sub: isFr ? 'Affiche' : 'Poster', ratio: 2 / 3 },
];
