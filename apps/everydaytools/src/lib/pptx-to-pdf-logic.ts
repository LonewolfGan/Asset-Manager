import { apiUrl, getResponseError, formatFetchError } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export interface PptxToPdfResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
}

export interface PptxFileValidationResult {
  isValid: boolean;
  errorTitle?: string;
  errorDesc?: string;
}

export interface PptxToPdfOptions {
  isFr?: boolean;
}

export const getSourceFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'PowerPoint',
  extension: 'pptx',
  icon: '/icons/pptx.svg',
  color: '#D83B01',
  subLabel: 'Microsoft PowerPoint',
});

export const getTargetFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: '#EC1C24',
  subLabel: 'Adobe Acrobat (.pdf)',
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

export function buildPdfFilename(filename?: string): string {
  if (!filename || typeof filename !== 'string') {
    return 'presentation.pdf';
  }
  const baseOnly = filename.replace(/^.*[/\\]/, '');
  const clean = baseOnly.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.(pptx|ppt|pdf)$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'presentation';
  return `${safeBase}.pdf`;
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

export async function convertPptxToPdf(
  file: File,
  _options: PptxToPdfOptions = {},
  isFr: boolean = false,
  signal?: AbortSignal
): Promise<PptxToPdfResult> {
  if (signal?.aborted) {
    throw new Error(isFr ? 'Conversion annulée' : 'Conversion cancelled');
  }

  const validation = validatePptxFile(file, isFr);
  if (!validation.isValid) {
    throw new Error(validation.errorDesc || validation.errorTitle || 'Invalid presentation file');
  }

  const formData = new FormData();
  formData.append('file', file);

  const endpoint = apiUrl('/convert/pptx-to-pdf');

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept-Language': isFr ? 'fr' : 'en',
      },
      signal,
    });
  } catch (err: any) {
    if (signal?.aborted) {
      throw new Error(isFr ? 'Conversion annulée' : 'Conversion cancelled');
    }
    throw new Error(formatFetchError(err, isFr));
  }

  if (!response.ok) {
    const errorMsg = await getResponseError(
      response,
      isFr
        ? 'Échec de la conversion de la présentation PowerPoint en PDF'
        : 'Failed to convert PowerPoint presentation to PDF'
    );
    throw new Error(errorMsg);
  }

  const blob = await response.blob();
  const filename = buildPdfFilename(file.name);

  return {
    blob,
    filename,
    sizeBefore: file.size,
    sizeAfter: blob.size,
  };
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function openPreview(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
}
