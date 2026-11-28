import mammoth from 'mammoth';
import { downloadBlob } from '@/lib/download';
import type { ConversionFormat } from '@/components/conversion';
import { formatConvertedFilename } from './output-naming';

export interface WordToHtmlResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
  textOutput: string;
}

export interface WordFileValidationResult {
  isValid: boolean;
  errorTitle?: string;
  errorDesc?: string;
}

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'Word',
  extension: 'docx',
  icon: '/icons/word.svg',
  color: 'var(--accent, #2563eb)',
  subLabel: isFr ? 'Format Word (.docx)' : 'Word Format (.docx)',
});

export const getTargetFormat = (isFr: boolean): ConversionFormat => ({
  name: 'HTML',
  extension: 'html',
  icon: '/icons/html.svg',
  color: 'var(--accent, #ea580c)',
  subLabel: isFr ? 'Code Web HTML5' : 'HTML5 Web Code',
});

const MAX_WORD_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function buildHtmlFilename(filename: string): string {
  return formatConvertedFilename(filename, 'html');
}

export function validateWordFile(
  selectedFile: File,
  isFr: boolean
): WordFileValidationResult {
  const isWord =
    selectedFile.name.toLowerCase().endsWith('.docx') ||
    selectedFile.name.toLowerCase().endsWith('.doc') ||
    selectedFile.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    selectedFile.type === 'application/msword';

  if (!isWord) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Format non supporté' : 'Unsupported format',
      errorDesc: isFr
        ? 'Veuillez sélectionner un document Word (.docx ou .doc) valide.'
        : 'Please select a valid Word (.docx or .doc) document.',
    };
  }

  if (selectedFile.size > MAX_WORD_FILE_SIZE) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Fichier trop volumineux' : 'File too large',
      errorDesc: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
        : 'File exceeds maximum allowed size of 50 MB.',
    };
  }

  return { isValid: true };
}

export function wrapStandaloneHtml(bodyHtml: string, title?: string): string {
  const safeTitle = title || 'Document';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; max-width: 800px; margin: 2rem auto; padding: 0 1rem; color: #1f2937; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #e5e7eb; padding: 0.5rem 0.75rem; text-align: left; }
    th { background-color: #f9fafb; font-weight: 600; }
    img { max-width: 100%; height: auto; }
    pre, code { background: #f3f4f6; border-radius: 4px; padding: 0.2rem 0.4rem; font-family: monospace; }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

export async function convertWordToHtml(
  file: File,
  options: { isFr: boolean; errorFallback?: string; standalone?: boolean }
): Promise<WordToHtmlResult> {
  const { isFr, errorFallback, standalone = true } = options;

  try {
    const arrayBuffer = await file.arrayBuffer();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { value: htmlContent } = await mammoth.convertToHtml(
      { arrayBuffer },
      {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        convertImage: mammoth.images.imgElement((element: any) =>
          element.read('base64').then((imageBuffer: string) => ({
            src: `data:${element.contentType};base64,${imageBuffer}`,
          }))
        ),
      }
    );

    const safeBodyHtml = htmlContent ?? '';
    const filename = buildHtmlFilename(file.name);
    const title = file.name.replace(/\.(docx?|doc)$/i, '');
    const finalHtml = standalone ? wrapStandaloneHtml(safeBodyHtml, title) : safeBodyHtml;
    const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });

    return {
      blob,
      filename,
      sizeBefore: file.size,
      sizeAfter: blob.size,
      textOutput: finalHtml,
    };
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : (errorFallback ??
            (isFr
              ? 'Échec de la conversion en HTML. Veuillez réessayer.'
              : 'Failed to convert to HTML. Please try again.'));
    throw new Error(message);
  }
}

export function triggerDownload(blob: Blob, filename: string): void {
  downloadBlob(blob, filename);
}
