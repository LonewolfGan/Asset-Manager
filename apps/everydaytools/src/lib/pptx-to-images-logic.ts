import { apiUrl, getResponseError, formatFetchError } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export interface PptxToImagesExecuteOptions {
  format: 'png' | 'jpeg';
  dpi: 150 | 300;
}

export interface PptxToImagesResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
  slideCount: number;
  format: string;
  dpi: number;
}

export interface PptxFileValidationResult {
  isValid: boolean;
  errorTitle?: string;
  errorDesc?: string;
}

export const getSourceFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'PowerPoint',
  extension: 'pptx',
  icon: '/icons/pptx.svg',
  color: '#D83B01',
  subLabel: 'Microsoft PowerPoint',
});

export const getTargetFormat = (isFr: boolean, format: 'png' | 'jpeg' = 'png'): ConversionFormat => ({
  name: format === 'png' ? 'Images PNG (ZIP)' : 'Images JPG (ZIP)',
  extension: 'zip',
  icon: '/icons/zip.svg',
  color: format === 'png' ? '#0066FF' : '#22A654',
  subLabel: isFr ? 'Archive ZIP haute résolution' : 'High-resolution ZIP archive',
});

const MAX_PPTX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'Ko', 'Mo', 'Go'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const val = parseFloat((bytes / Math.pow(k, i)).toFixed(2));
  return `${val} ${sizes[i]}`;
}

export function buildZipFilename(filename?: string): string {
  if (!filename || typeof filename !== 'string') {
    return 'presentation_slides.zip';
  }
  const baseOnly = filename.replace(/^.*[/\\]/, '');
  const clean = baseOnly.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.(pptx|ppt|zip)$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'presentation';
  return `${safeBase}_slides.zip`;
}

export function validatePptxFile(
  selectedFile: File,
  isFr: boolean
): PptxFileValidationResult {
  const name = selectedFile.name.toLowerCase();
  const isPptxExt = name.endsWith('.pptx') || name.endsWith('.ppt');
  const isPptxMime =
    selectedFile.type ===
      'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
    selectedFile.type === 'application/vnd.ms-powerpoint' ||
    selectedFile.type === 'application/zip' ||
    selectedFile.type === 'application/x-zip-compressed';

  if (!isPptxExt && !isPptxMime) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Format non supporté' : 'Unsupported format',
      errorDesc: isFr
        ? 'Veuillez sélectionner une présentation PowerPoint (.pptx ou .ppt) valide.'
        : 'Please select a valid PowerPoint presentation (.pptx or .ppt).',
    };
  }

  if (selectedFile.size > MAX_PPTX_FILE_SIZE) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Fichier trop volumineux' : 'File too large',
      errorDesc: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
        : 'File exceeds the maximum allowed size of 50 MB.',
    };
  }

  return { isValid: true };
}

function sanitizeErrorMessage(msg: string, isFr: boolean): string {
  const sanitized = msg
    .replace(/\b(libreoffice|soffice|impress|pymupdf|fitz|python|processpool|docker|oracle|vm)\b/gi, 'engine')
    .trim();

  if (
    sanitized.toLowerCase().includes('engine') ||
    sanitized.toLowerCase().includes('internal') ||
    sanitized.toLowerCase().includes('failed')
  ) {
    return isFr
      ? 'La conversion de la présentation PowerPoint a échoué. Veuillez vérifier le fichier et réessayer.'
      : 'PowerPoint presentation conversion failed. Please verify the file and try again.';
  }
  return sanitized;
}

export async function convertPptxToImages(
  file: File,
  options: PptxToImagesExecuteOptions,
  isFr: boolean = false,
  signal?: AbortSignal
): Promise<PptxToImagesResult> {
  const formData = new FormData();
  formData.append('file', file);

  const format = options.format || 'png';
  const dpi = options.dpi || 150;

  const endpoint = `${apiUrl('/convert/pptx-to-images')}?format=${encodeURIComponent(
    format
  )}&dpi=${encodeURIComponent(dpi)}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal,
      headers: {
        'Accept-Language': isFr ? 'fr' : 'en',
      },
    });

    if (!res.ok) {
      const errorMsg = await getResponseError(res, isFr ? 'fr' : 'en');
      throw new Error(sanitizeErrorMessage(errorMsg, isFr));
    }

    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition');
    let filename = buildZipFilename(file.name);

    if (disposition) {
      const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
      if (utf8Match && utf8Match[1]) {
        filename = decodeURIComponent(utf8Match[1]);
      } else {
        const asciiMatch = disposition.match(/filename="?([^";]+)"?/i);
        if (asciiMatch && asciiMatch[1]) {
          filename = asciiMatch[1];
        }
      }
    }

    const slideCount = Number(res.headers.get('x-slide-count') || 1);
    const resolvedFormat = res.headers.get('x-output-format') || format;
    const resolvedDpi = Number(res.headers.get('x-output-dpi') || dpi);

    return {
      blob,
      filename,
      sizeBefore: file.size,
      sizeAfter: blob.size,
      slideCount,
      format: resolvedFormat,
      dpi: resolvedDpi,
    };
  } catch (err: unknown) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const formatted = formatFetchError(err, isFr);
    throw new Error(sanitizeErrorMessage(formatted, isFr));
  }
}
