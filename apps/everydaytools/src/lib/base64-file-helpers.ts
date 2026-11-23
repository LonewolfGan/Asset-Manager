import { applyLineBreaks, base64ToBlob, type ChunkSize, type DetectedBase64Binary } from './base64-logic';

export interface FileEncodeOptions {
  dataUriPrefix: boolean;
  urlSafe: boolean;
  stripPadding: boolean;
  chunkSize: ChunkSize;
}

export interface ResolveDownloadParams {
  mode: 'encode' | 'decode';
  input: string;
  output: string;
  detectedBinary: DetectedBase64Binary | null;
}

export interface DownloadInfo {
  blob: Blob;
  filename: string;
  isBinary: boolean;
}

/**
 * Transforms raw dataUrl from file reading into formatted Base64 string according to user options
 */
export function prepareEncodedFileResult(
  dataUrl: string,
  options: FileEncodeOptions
): string {
  const match = dataUrl.match(/^(data:[^;]+;base64,)([\s\S]+)$/i);
  const prefix = match ? match[1] : '';
  let payload = match ? match[2] : dataUrl;

  if (options.urlSafe) {
    payload = payload.replace(/\+/g, '-').replace(/\//g, '_');
  }
  if (options.stripPadding) {
    payload = payload.replace(/=+$/, '');
  }
  if (options.chunkSize > 0) {
    payload = applyLineBreaks(payload, options.chunkSize);
  }

  return options.dataUriPrefix && prefix ? `${prefix}${payload}` : payload;
}

/**
 * Resolves the download Blob, filename and binary flag for output file saving
 */
export function resolveDownloadInfo({
  mode,
  input,
  output,
  detectedBinary,
}: ResolveDownloadParams): DownloadInfo {
  const isBinary = Boolean(mode === 'decode' && detectedBinary?.dataUrl);
  const blob = isBinary
    ? base64ToBlob(input, detectedBinary!.mimeType)
    : new Blob([output], { type: 'text/plain;charset=utf-8' });
  const filename = isBinary
    ? `decoded-file.${detectedBinary!.extension}`
    : (mode === 'encode' ? 'encoded-base64.txt' : 'decoded-text.txt');

  return { blob, filename, isBinary };
}
