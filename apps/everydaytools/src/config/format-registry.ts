import type { ConversionFormat } from '@/components/conversion/types';

export type FormatKey =
  | 'image'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'text'
  | 'epub'
  | 'html'
  | 'markdown'
  | 'csv'
  | 'json';

export const FORMAT_THEMES: Record<FormatKey, ConversionFormat> = {
  image: {
    name: 'Image',
    extension: 'png, jpg, webp',
    icon: '/icons/image.svg',
    color: '#FF6B35',
    subLabel: 'JPG, PNG, WEBP, TIFF, BMP, GIF',
  },
  pdf: {
    name: 'PDF',
    extension: 'pdf',
    icon: '/icons/pdf.svg',
    color: '#EC1C24',
    subLabel: 'Document PDF',
  },
  word: {
    name: 'Word',
    extension: 'docx',
    icon: '/icons/word.svg',
    color: '#185ABD',
    subLabel: 'Microsoft Word Document',
  },
  excel: {
    name: 'Excel',
    extension: 'xlsx',
    icon: '/icons/excel.svg',
    color: '#107C41',
    subLabel: 'Microsoft Excel Spreadsheet',
  },
  powerpoint: {
    name: 'PowerPoint',
    extension: 'pptx',
    icon: '/icons/powerpoint.svg',
    color: '#D83B01',
    subLabel: 'Microsoft PowerPoint Presentation',
  },
  text: {
    name: 'Text',
    extension: 'txt',
    icon: '/icons/txt.svg',
    color: '#4B5563',
    subLabel: 'Plain text (UTF-8)',
  },
  epub: {
    name: 'EPUB',
    extension: 'epub',
    icon: '/icons/epub.svg',
    color: '#8B5CF6',
    subLabel: 'Electronic Publication',
  },
  html: {
    name: 'HTML',
    extension: 'html',
    icon: '/icons/html.svg',
    color: '#E34F26',
    subLabel: 'Hypertext Markup Language',
  },
  markdown: {
    name: 'Markdown',
    extension: 'md',
    icon: '/icons/markdown.svg',
    color: '#0284C7',
    subLabel: 'Markdown Document',
  },
  csv: {
    name: 'CSV',
    extension: 'csv',
    icon: '/icons/csv.svg',
    color: '#10B981',
    subLabel: 'Comma-Separated Values',
  },
  json: {
    name: 'JSON',
    extension: 'json',
    icon: '/icons/json.svg',
    color: '#F59E0B',
    subLabel: 'JavaScript Object Notation',
  },
};

export function getFormatTheme(key: FormatKey, isFr: boolean = true): ConversionFormat {
  const base = FORMAT_THEMES[key];
  if (key === 'text') {
    return {
      ...base,
      name: isFr ? 'Texte' : 'Text',
      subLabel: isFr ? 'Texte brut (UTF-8)' : 'Plain text (UTF-8)',
    };
  }
  if (key === 'pdf') {
    return {
      ...base,
      subLabel: isFr ? 'Document PDF' : 'PDF Document',
    };
  }
  return { ...base };
}

export function getImageFormat(isFr: boolean = true): ConversionFormat {
  return {
    ...FORMAT_THEMES.image,
    name: 'Image',
    subLabel: isFr ? 'JPG, PNG, WEBP, TIFF, BMP, GIF' : 'JPG, PNG, WEBP, TIFF, BMP, GIF',
  };
}

export function getPdfFormat(isFr: boolean = true): ConversionFormat {
  return getFormatTheme('pdf', isFr);
}

export function getTextFormat(isFr: boolean = true): ConversionFormat {
  return getFormatTheme('text', isFr);
}

const EXTENSION_COLOR_MAP: Record<string, string> = {
  png: '#0066FF',
  jpg: '#22A654',
  jpeg: '#22A654',
  webp: '#009688',
  pdf: '#EC1C24',
  docx: '#185ABD',
  doc: '#185ABD',
  word: '#185ABD',
  xlsx: '#107C41',
  xls: '#107C41',
  excel: '#107C41',
  pptx: '#D83B01',
  ppt: '#D83B01',
  powerpoint: '#D83B01',
  txt: '#4B5563',
  text: '#4B5563',
  epub: '#8B5CF6',
  html: '#E34F26',
  htm: '#E34F26',
  md: '#0284C7',
  markdown: '#0284C7',
  csv: '#10B981',
  json: '#F59E0B',
  image: '#FF6B35',
};

export function resolveFormatColor(formatOrExt: string): string {
  const normalized = formatOrExt.trim().toLowerCase().replace(/^\./, '');
  return EXTENSION_COLOR_MAP[normalized] ?? '#FF6B35';
}
