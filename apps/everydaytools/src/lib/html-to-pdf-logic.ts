import { apiUrl } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export type HtmlToPdfMode = 'upload' | 'paste';

export type PaperSize = 'A4' | 'Letter';
export type Orientation = 'portrait' | 'landscape';
export type MarginSize = 'normal' | 'compact' | 'wide' | 'none';

export interface HtmlToPdfOptions {
  paperSize?: PaperSize;
  orientation?: Orientation;
  margin?: MarginSize;
  printBackground?: boolean;
}

export interface HtmlToPdfResult {
  blob: Blob;
  filename: string;
  sizeBefore?: number;
  sizeAfter: number;
}

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'HTML',
  extension: 'html',
  icon: '/icons/html.svg',
  color: 'var(--accent, #ea580c)',
  subLabel: isFr ? 'Document HTML5' : 'HTML5 Document',
});

export const getTargetFormat = (): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: 'var(--accent, #dc2626)',
  subLabel: 'Adobe Acrobat',
});

export const HTML_SAMPLE_FR = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Facture Proforma - EverydayTools</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #18181b; padding: 24px; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e4e4e7; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; color: #09090b; }
    .badge { background: #f4f4f5; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th { text-align: left; background: #f4f4f5; padding: 10px; font-size: 13px; border-bottom: 1px solid #d4d4d8; }
    td { padding: 10px; border-bottom: 1px solid #e4e4e7; font-size: 13px; }
    .total { text-align: right; margin-top: 24px; font-size: 16px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Facture N° 2026-0842</h1>
      <p style="color: #71717a; font-size: 13px; margin: 4px 0 0;">Date d'émission : 18 Novembre 2026</p>
    </div>
    <div class="badge">PAYÉE</div>
  </div>
  <table>
    <thead><tr><th>Description</th><th>Qté</th><th>Prix Unit.</th><th>Total</th></tr></thead>
    <tbody>
      <tr><td>Abonnement Plateforme Cloud Pro (Annuel)</td><td>1</td><td>240,00 €</td><td>240,00 €</td></tr>
      <tr><td>Pack Moteurs Conversion Haute Fidélité</td><td>1</td><td>80,00 €</td><td>80,00 €</td></tr>
    </tbody>
  </table>
  <div class="total">Total TTC : 320,00 €</div>
</body>
</html>`;

export const HTML_SAMPLE_EN = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Summary Report - EverydayTools</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #18181b; padding: 24px; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e4e4e7; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; color: #09090b; }
    .badge { background: #f4f4f5; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th { text-align: left; background: #f4f4f5; padding: 10px; font-size: 13px; border-bottom: 1px solid #d4d4d8; }
    td { padding: 10px; border-bottom: 1px solid #e4e4e7; font-size: 13px; }
    .total { text-align: right; margin-top: 24px; font-size: 16px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Invoice # 2026-0842</h1>
      <p style="color: #71717a; font-size: 13px; margin: 4px 0 0;">Issue Date: November 18, 2026</p>
    </div>
    <div class="badge">PAID</div>
  </div>
  <table>
    <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
    <tbody>
      <tr><td>Cloud Pro Platform Subscription (Annual)</td><td>1</td><td>$240.00</td><td>$240.00</td></tr>
      <tr><td>High-Fidelity Engine Pack</td><td>1</td><td>$80.00</td><td>$80.00</td></tr>
    </tbody>
  </table>
  <div class="total">Total Due: $320.00</div>
</body>
</html>`;

export function validateHtmlFile(file: File, isFr: boolean): FileValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasValidExt =
    lowerName.endsWith('.html') ||
    lowerName.endsWith('.htm') ||
    lowerName.endsWith('.xhtml');

  const hasValidMime =
    file.type === 'text/html' ||
    file.type === 'application/xhtml+xml' ||
    file.type === 'text/plain' ||
    file.type === '';

  if (!hasValidExt || !hasValidMime) {
    return {
      isValid: false,
      error: isFr
        ? 'Veuillez sélectionner un fichier HTML (.html, .htm, .xhtml) valide.'
        : 'Please select a valid HTML file (.html, .htm, .xhtml).',
    };
  }

  if (file.size > 2 * 1024 * 1024) {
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
  mode: HtmlToPdfMode,
  file?: File,
  isFr = false
): string {
  if (mode === 'upload' && file) {
    const baseName = file.name.replace(/\.(html?|xhtml)$/i, '').trim();
    const safeBase = baseName || 'document';
    return `${safeBase}.pdf`;
  }
  return isFr ? 'document-web.pdf' : 'web-document.pdf';
}

export interface ConvertHtmlToPdfParams {
  mode: HtmlToPdfMode;
  file?: File;
  htmlInput?: string;
  options?: HtmlToPdfOptions;
  fallbackError?: string;
}

export async function convertHtmlToPdf({
  mode,
  file,
  htmlInput = '',
  options = {},
  fallbackError,
}: ConvertHtmlToPdfParams): Promise<Blob> {
  const endpoint = apiUrl('/api/convert/html-to-pdf');
  const fallbackEndpoint = apiUrl('/api/tools/html-to-pdf');

  const optsPayload = {
    paperSize: options.paperSize ?? 'A4',
    orientation: options.orientation ?? 'portrait',
    margin: options.margin ?? 'normal',
    printBackground: options.printBackground !== false,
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
      fd.append('printBackground', String(optsPayload.printBackground));

      return fetch(url, {
        method: 'POST',
        body: fd,
      });
    }

    const bodyContent = {
      html: htmlInput,
      ...optsPayload,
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
        'Failed to convert HTML document to PDF. Please try again.'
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
