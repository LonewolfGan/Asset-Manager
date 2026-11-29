import { PDFDocument } from 'pdf-lib';
import type { ConversionFormat } from '@/components/conversion';
import { FORMAT_THEMES } from '@/config/format-registry';
import { formatConvertedFilename } from './output-naming';

export type PageSizeOption = 'fit' | 'a4';
export type PageOrientation = 'auto' | 'portrait' | 'landscape';
export type PageMarginOption = 'none' | 'small' | 'normal';

export interface ImageToPdfOptions {
  pageSize?: PageSizeOption;
  orientation?: PageOrientation;
  margin?: PageMarginOption;
  convertEndpoint?: string;
  signal?: AbortSignal;
}

export const ALLOWED_IMAGE_EXTENSIONS = [
  'jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'tiff', 'bmp', 'heic', 'heif', 'svg'
];

export const MAX_IMAGE_TO_PDF_TOTAL_BYTES = 100 * 1024 * 1024; // 100 MB

export const MARGIN_VALUES: Record<PageMarginOption, number> = {
  none: 0,
  small: 20,
  normal: 40,
};

export const A4_DIMENSIONS = {
  width: 595.28,
  height: 841.89,
};

export function getSourceImagesFormat(): ConversionFormat {
  return {
    name: 'Images',
    extension: 'jpg, png, webp, heic',
    icon: '/icons/jpg.svg',
    color: FORMAT_THEMES.image.color,
    subLabel: 'JPG, PNG, WEBP, AVIF, HEIC, TIFF, BMP',
  };
}

export function getTargetPdfFormat(isFr: boolean): ConversionFormat {
  return {
    name: 'PDF',
    extension: 'pdf',
    icon: '/icons/pdf.svg',
    color: FORMAT_THEMES.pdf.color,
    subLabel: isFr ? 'Document PDF Unique' : 'Single PDF Document',
  };
}

export function filterValidImageFiles(files: File[]): {
  validFiles: File[];
  invalidCount: number;
} {
  const validFiles = files.filter((file) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    return ALLOWED_IMAGE_EXTENSIONS.includes(ext ?? '');
  });
  return {
    validFiles,
    invalidCount: files.length - validFiles.length,
  };
}

export function validateImageFiles(
  files: File[]
): { valid: boolean; error?: 'no_files' | 'files_too_large' } {
  if (files.length === 0) {
    return { valid: false, error: 'no_files' };
  }

  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
  if (totalBytes > MAX_IMAGE_TO_PDF_TOTAL_BYTES) {
    return { valid: false, error: 'files_too_large' };
  }

  return { valid: true };
}

export function buildCombinedPdfFilename(files: File[], _isFr?: boolean): string {
  if (files.length === 1) {
    return formatConvertedFilename(files[0].name, 'pdf');
  }
  return 'images-combined.pdf';
}

export function calculatePageAndImageGeometry(
  imgWidth: number,
  imgHeight: number,
  options?: {
    pageSize?: PageSizeOption;
    orientation?: PageOrientation;
    margin?: PageMarginOption;
  }
): {
  pageWidth: number;
  pageHeight: number;
  imgX: number;
  imgY: number;
  drawWidth: number;
  drawHeight: number;
} {
  const pageSize = options?.pageSize ?? 'fit';
  const orientation = options?.orientation ?? 'auto';
  const marginOpt = options?.margin ?? 'none';

  if (pageSize === 'fit') {
    return {
      pageWidth: imgWidth,
      pageHeight: imgHeight,
      imgX: 0,
      imgY: 0,
      drawWidth: imgWidth,
      drawHeight: imgHeight,
    };
  }

  // A4 mode
  const isLandscape =
    orientation === 'landscape' ||
    (orientation === 'auto' && imgWidth > imgHeight);

  const pageWidth = isLandscape ? A4_DIMENSIONS.height : A4_DIMENSIONS.width;
  const pageHeight = isLandscape ? A4_DIMENSIONS.width : A4_DIMENSIONS.height;

  const margin = MARGIN_VALUES[marginOpt] ?? 0;
  const availableW = Math.max(10, pageWidth - 2 * margin);
  const availableH = Math.max(10, pageHeight - 2 * margin);

  const scale = Math.min(availableW / imgWidth, availableH / imgHeight, 1);
  const drawWidth = imgWidth * scale;
  const drawHeight = imgHeight * scale;

  const imgX = (pageWidth - drawWidth) / 2;
  const imgY = (pageHeight - drawHeight) / 2;

  return {
    pageWidth,
    pageHeight,
    imgX,
    imgY,
    drawWidth,
    drawHeight,
  };
}

export function cleanErrorMessage(rawError: unknown, isFr: boolean): string {
  if (!rawError) {
    return isFr
      ? 'Échec de la génération du document PDF.'
      : 'Failed to generate PDF document.';
  }
  const text =
    rawError instanceof Error
      ? rawError.message
      : typeof rawError === 'string'
      ? rawError
      : '';

  const sanitized = text
    .replace(/(?:\/[a-zA-Z0-9._-]+)+/g, '')
    .replace(/node_modules[a-zA-Z0-9._\-/]*/gi, '')
    .replace(/sharp|libvips|processpool|docker|oracle|vm/gi, '')
    .replace(/^error(?:\s+at)?\s*[:\-\s]+/i, '')
    .replace(/[:_\\-]{2,}/g, ' ')
    .trim();

  if (!sanitized) {
    return isFr
      ? 'Échec de la génération du document PDF.'
      : 'Failed to generate PDF document.';
  }
  return sanitized;
}

export async function normaliseToEmbeddable(
  file: File,
  convertEndpoint = '/api/convert/image',
  signal?: AbortSignal
): Promise<{ buffer: ArrayBuffer; mime: 'image/jpeg' | 'image/png' }> {
  if (signal?.aborted) {
    throw new DOMException('Operation aborted', 'AbortError');
  }

  if (file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')) {
    return { buffer: await file.arrayBuffer(), mime: 'image/png' };
  }
  if (
    file.type === 'image/jpeg' ||
    file.type === 'image/jpg' ||
    file.name.toLowerCase().endsWith('.jpg') ||
    file.name.toLowerCase().endsWith('.jpeg')
  ) {
    return { buffer: await file.arrayBuffer(), mime: 'image/jpeg' };
  }

  // Convert other formats to JPEG via backend converter
  const form = new FormData();
  form.append('file', file);
  form.append('format', 'image/jpeg');
  form.append('quality', '0.92');

  const res = await fetch(convertEndpoint, {
    method: 'POST',
    body: form,
    signal,
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
    throw new Error(
      err.message ?? err.error ?? `Impossible de convertir ${file.name} dans un format intégrable en PDF.`
    );
  }
  const buffer = await res.arrayBuffer();
  return { buffer, mime: 'image/jpeg' };
}

export async function generatePdfFromImages(
  files: File[],
  options?: ImageToPdfOptions,
  onProgress?: (percent: number, stage: string) => void
): Promise<{ blob: Blob; totalSizeBefore: number; pageCount: number }> {
  const signal = options?.signal;
  if (signal?.aborted) {
    throw new DOMException('Operation aborted', 'AbortError');
  }

  onProgress?.(10, 'reading');

  const pdfDoc = await PDFDocument.create();
  let totalSizeBefore = 0;

  for (let i = 0; i < files.length; i++) {
    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    const file = files[i];
    totalSizeBefore += file.size;

    const { buffer, mime } = await normaliseToEmbeddable(
      file,
      options?.convertEndpoint,
      signal
    );

    const img =
      mime === 'image/png'
        ? await pdfDoc.embedPng(buffer)
        : await pdfDoc.embedJpg(buffer);

    const geo = calculatePageAndImageGeometry(img.width, img.height, {
      pageSize: options?.pageSize,
      orientation: options?.orientation,
      margin: options?.margin,
    });

    const page = pdfDoc.addPage([geo.pageWidth, geo.pageHeight]);
    page.drawImage(img, {
      x: geo.imgX,
      y: geo.imgY,
      width: geo.drawWidth,
      height: geo.drawHeight,
    });

    const percent = Math.min(75, 10 + Math.round((65 * (i + 1)) / files.length));
    onProgress?.(percent, 'embedding');
  }

  if (signal?.aborted) {
    throw new DOMException('Operation aborted', 'AbortError');
  }

  onProgress?.(85, 'serializing');
  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });

  onProgress?.(100, 'done');
  return { blob, totalSizeBefore, pageCount: files.length };
}
