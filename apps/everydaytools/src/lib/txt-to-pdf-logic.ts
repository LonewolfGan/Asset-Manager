import { apiUrl } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export type TxtToPdfMode = 'upload' | 'paste';

export type PaperSize = 'A4' | 'Letter';
export type Orientation = 'portrait' | 'landscape';
export type MarginSize = 'normal' | 'compact' | 'wide' | 'none';
export type FontFamily = 'Courier' | 'Helvetica' | 'TimesRoman';
export type FontSize = 10 | 11 | 12 | 14;

export interface TxtToPdfOptions {
  paperSize?: PaperSize;
  orientation?: Orientation;
  margin?: MarginSize;
  fontFamily?: FontFamily;
  fontSize?: FontSize;
  lineNumbers?: boolean;
}

export interface TxtToPdfResult {
  blob: Blob;
  filename: string;
  sizeBefore?: number;
  sizeAfter: number;
}

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export const defaultTxtToPdfOptions: TxtToPdfOptions = {
  paperSize: 'A4',
  orientation: 'portrait',
  margin: 'normal',
  fontFamily: 'Courier',
  fontSize: 11,
  lineNumbers: false,
};

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: isFr ? 'Texte' : 'Text',
  extension: 'txt',
  icon: '/icons/txt.svg',
  color: '#4B5563',
  subLabel: isFr ? 'Texte Brut UTF-8' : 'Plain Text UTF-8',
});

export const getTargetFormat = (): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: '#EC1C24',
  subLabel: 'Adobe Acrobat',
});

export const TXT_SAMPLE_FR = `RAPPORT D'ACTIVITÉ TECHNIQUE
EverydayTools Studio — Novembre 2026

1. OBJET ET CONTEXTE
Ce document présente le récapitulatif des opérations techniques et d'infrastructure.
Les modules de conversion ont été certifiés conformes aux exigences Awwwards.

2. STATISTIQUES OPÉRATIONNELLES
- Temps de réponse médian : < 250ms
- Précision typographique : 100% vectorielle
- Encodage : UTF-8 universel (préservation des accents et diacritiques)

3. RECOMMANDATIONS
Poursuivre la couverture TDD systématique sur les formats suivants.
`;

export const TXT_SAMPLE_EN = `TECHNICAL ACTIVITY REPORT
EverydayTools Studio — November 2026

1. PURPOSE AND CONTEXT
This document summarizes technical operations and infrastructure milestones.
All conversion engines have been certified against Awwwards excellence standards.

2. OPERATIONAL METRICS
- Median latency: < 250ms
- Typographic precision: 100% vector-grade
- Encoding: Universal UTF-8 (accents and diacritics preserved)

3. NEXT STEPS
Continue systematic TDD coverage across remaining formats.
`;

const WIN_ANSI_EXTRA_POINTS = new Set([
  338, 339, 352, 353, 376, 381, 382, 402, 710, 732,
  8211, 8212, 8216, 8217, 8218, 8220, 8221, 8222, 8224, 8225,
  8226, 8230, 8240, 8249, 8250, 8364, 8482,
]);

export function sanitizeWinAnsi(text: string): string {
  let result = '';
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (const char of normalized) {
    if (char === '\n') {
      result += '\n';
      continue;
    }
    if (char === '\t') {
      result += '    ';
      continue;
    }
    const code = char.codePointAt(0) ?? 0;
    if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255) || WIN_ANSI_EXTRA_POINTS.has(code)) {
      result += char;
    } else {
      result += '?';
    }
  }
  return result;
}

export function validateTxtFile(selectedFile: File, isFr = false): FileValidationResult {
  const name = selectedFile.name.toLowerCase();
  const isTxt =
    name.endsWith('.txt') ||
    name.endsWith('.text') ||
    name.endsWith('.log') ||
    name.endsWith('.conf') ||
    name.endsWith('.ini') ||
    name.endsWith('.asc') ||
    selectedFile.type === 'text/plain' ||
    selectedFile.type === '';

  if (!isTxt) {
    return {
      isValid: false,
      error: isFr
        ? 'Veuillez sélectionner un fichier texte (.txt, .log, .conf) valide.'
        : 'Please select a valid text file (.txt, .log, .conf).',
    };
  }

  if (selectedFile.size > 2 * 1024 * 1024) {
    return {
      isValid: false,
      error: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 2 Mo.'
        : 'File exceeds the maximum allowed size of 2 MB.',
    };
  }

  return { isValid: true };
}

export function buildPdfFilename(
  mode: TxtToPdfMode,
  file?: File | null,
  isFr = false
): string {
  if (mode === 'upload' && file) {
    return file.name.replace(/\.[a-zA-Z0-9]+$/i, '.pdf');
  }
  return isFr ? 'texte-converti.pdf' : 'converted-text.pdf';
}

export async function convertTxtToPdf(params: {
  mode: TxtToPdfMode;
  file?: File | null;
  textInput?: string;
  options?: TxtToPdfOptions;
  fallbackError?: string;
}): Promise<Blob> {
  const { mode, file, textInput = '', options = {}, fallbackError } = params;
  const endpoint = apiUrl('/api/convert/txt-to-pdf');
  const fallbackEndpoint = apiUrl('/convert/txt-to-pdf');

  const optsPayload = {
    paperSize: options.paperSize ?? 'A4',
    orientation: options.orientation ?? 'portrait',
    margin: options.margin ?? 'normal',
    fontFamily: options.fontFamily ?? 'Courier',
    fontSize: String(options.fontSize ?? 11),
    lineNumbers: String(options.lineNumbers === true),
  };

  const executeCall = async (url: string): Promise<Response> => {
    if (mode === 'upload') {
      if (!file) {
        throw new Error('No file provided for upload conversion');
      }
      const fd = new FormData();
      fd.append('file', file);
      fd.append('paperSize', optsPayload.paperSize);
      fd.append('orientation', optsPayload.orientation);
      fd.append('margin', optsPayload.margin);
      fd.append('fontFamily', optsPayload.fontFamily);
      fd.append('fontSize', optsPayload.fontSize);
      fd.append('lineNumbers', optsPayload.lineNumbers);

      return fetch(url, {
        method: 'POST',
        body: fd,
      });
    }

    const bodyContent = {
      text: textInput,
      ...optsPayload,
      lineNumbers: options.lineNumbers === true,
      fontSize: options.fontSize ?? 11,
    };

    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyContent),
    });
  };

  let res: Response;
  try {
    res = await executeCall(endpoint);
    if (!res.ok && res.status === 404) {
      res = await executeCall(fallbackEndpoint);
    }
  } catch {
    res = await executeCall(fallbackEndpoint);
  }

  if (!res.ok) {
    const errJson = (await res.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
    };
    throw new Error(
      errJson.message ??
        errJson.error ??
        fallbackError ??
        'Failed to convert text document to PDF. Please try again.'
    );
  }

  return res.blob();
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export function openPdfPreview(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60000);
}
