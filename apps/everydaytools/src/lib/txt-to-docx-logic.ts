import { Document, Packer, Paragraph, TextRun } from 'docx';
import { apiUrl } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export type TxtToDocxMode = 'upload' | 'paste';

export type FontFamily = 'Calibri' | 'Arial' | 'Times New Roman' | 'Courier New';
export type FontSize = 10 | 11 | 12 | 14;
export type LineSpacing = 'single' | '1.15' | '1.5' | 'double';
export type MarginSize = 'normal' | 'compact' | 'wide';

export interface TxtToDocxOptions {
  fontFamily?: FontFamily;
  fontSize?: FontSize | number;
  lineSpacing?: LineSpacing;
  margin?: MarginSize;
  lineNumbers?: boolean;
}

export interface TxtToDocxResult {
  blob: Blob;
  filename: string;
  sizeBefore?: number;
  sizeAfter: number;
}

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export const defaultTxtToDocxOptions: TxtToDocxOptions = {
  fontFamily: 'Calibri',
  fontSize: 11,
  lineSpacing: '1.15',
  margin: 'normal',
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
  name: 'Word',
  extension: 'docx',
  icon: '/icons/word.svg',
  color: '#185ABD',
  subLabel: 'Microsoft Word',
});

export const TXT_DOCX_SAMPLE_FR = `PROPOSITION COMMERCIALE & TECHNIQUE
EverydayTools Studio — Solutions Documentaires Haute Fidélité

1. RÉSUMÉ EXÉCUTIF
EverydayTools propose une suite unifiée pour le traitement instantané et sécurisé de vos flux documentaires.

2. OBJECTIFS DU PROJET
- Automatisation complète des conversions de fichiers (.txt, .md, .html, .pdf)
- Préservation rigoureuse de la typographie, des espacements et des métriques
- Confidentialité absolue et conformité stricte aux normes RGPD

3. CALENDRIER OPÉRATIONNEL
Phase 1 : Cadrage technique et intégration API (Semaines 1 à 3)
Phase 2 : Déploiement et tests d'assurance qualité (Semaines 4 et 5)
Phase 3 : Maintenance proactive et support continu
`;

export const TXT_DOCX_SAMPLE_EN = `BUSINESS & TECHNICAL PROPOSAL
EverydayTools Studio — High-Fidelity Document Solutions

1. EXECUTIVE SUMMARY
EverydayTools offers a unified software suite for instant and secure processing of document workflows.

2. PROJECT OBJECTIVES
- Complete automation of file conversions (.txt, .md, .html, .pdf)
- Strict preservation of typography, paragraph spacing, and metrics
- Complete confidentiality and strict GDPR compliance

3. TIMELINE & MILESTONES
Phase 1: Technical scoping and API integration (Weeks 1 to 3)
Phase 2: Deployment and QA testing (Weeks 4 and 5)
Phase 3: Proactive maintenance and ongoing support
`;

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

export function buildDocxFilename(
  mode: TxtToDocxMode,
  file?: File | null,
  isFr = false
): string {
  if (mode === 'upload' && file) {
    const base = file.name.replace(/\.[a-zA-Z0-9]+$/i, '');
    return `${base || 'document'}.docx`;
  }
  return isFr ? 'texte-converti.docx' : 'converted-text.docx';
}

export async function convertTxtToDocxClientFallback(
  text: string,
  options: TxtToDocxOptions = {}
): Promise<Blob> {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');

  const font = options.fontFamily ?? 'Calibri';
  const sizeHalfPoints = (options.fontSize ? Number(options.fontSize) : 11) * 2;
  const lineSpacingMap: Record<LineSpacing, number> = { single: 240, '1.15': 276, '1.5': 360, double: 480 };
  const lineSpacingDxa = lineSpacingMap[options.lineSpacing ?? '1.15'] ?? 276;
  const marginMap: Record<MarginSize, number> = { compact: 720, normal: 1440, wide: 2160 };
  const marginTwips = marginMap[options.margin ?? 'normal'] ?? 1440;
  const showLineNumbers = options.lineNumbers === true;

  const paragraphs: Paragraph[] = lines.map((line, index) => {
    const textRuns: TextRun[] = [];

    if (showLineNumbers) {
      const lineNumStr = String(index + 1).padStart(4, ' ') + '  ';
      textRuns.push(
        new TextRun({
          text: lineNumStr,
          font: 'Courier New',
          size: Math.max(16, sizeHalfPoints - 2),
          color: '888888',
        })
      );
    }

    textRuns.push(
      new TextRun({ text: line || ' ', font, size: sizeHalfPoints, color: '111111' })
    );

    return new Paragraph({
      children: textRuns,
      spacing: { after: 100, line: lineSpacingDxa },
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
              right: marginTwips,
            },
          },
        },
        children: paragraphs,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function convertTxtToDocx(params: {
  mode: TxtToDocxMode;
  file?: File | null;
  textInput?: string;
  options?: TxtToDocxOptions;
  fallbackError?: string;
}): Promise<Blob> {
  const { mode, file, textInput = '', options = {}, fallbackError } = params;
  const endpoint = apiUrl('/api/convert/txt-to-docx');
  const fallbackEndpoint = apiUrl('/convert/txt-to-docx');

  const optsPayload = {
    fontFamily: options.fontFamily ?? 'Calibri',
    fontSize: String(options.fontSize ?? 11),
    lineSpacing: options.lineSpacing ?? '1.15',
    margin: options.margin ?? 'normal',
    lineNumbers: String(options.lineNumbers === true),
  };

  const executeCall = async (url: string): Promise<Response> => {
    if (mode === 'upload') {
      if (!file) {
        throw new Error('No file provided for upload conversion');
      }
      const fd = new FormData();
      fd.append('file', file);
      fd.append('fontFamily', optsPayload.fontFamily);
      fd.append('fontSize', optsPayload.fontSize);
      fd.append('lineSpacing', optsPayload.lineSpacing);
      fd.append('margin', optsPayload.margin);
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
    // If backend unreachable, run client fallback
    const rawText = mode === 'upload' && file ? await file.text() : textInput;
    return convertTxtToDocxClientFallback(rawText, options);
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
        'Failed to convert text document to Word. Please try again.'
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
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
