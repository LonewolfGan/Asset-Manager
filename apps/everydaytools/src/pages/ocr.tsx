import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { formatBytes } from '@/lib/utils';
import { downloadBlob } from '@/lib/download';
import { CodeWorkspace } from '@/components/ui/code-workspace';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  DocumentNextActionModal,
} from '@/components/conversion';
import { OcrLanguageSelector, OcrErrorBanner } from '@/components/ocr';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createImageOcrEngine } from '@/engine/engines/image-ocr-engine';
import {
  getSourceFormat,
  getTargetFormat,
  getSupportedLanguages,
  calculateOcrStats,
} from '@/lib/ocr-logic';

export default function Ocr() {
  const { t, isFr } = useLocale();
  const tc = t.ocr;

  const [lang, setLang] = useState<string>('ara+fra+eng');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState<boolean>(false);

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);
  const supportedLanguages = useMemo(() => getSupportedLanguages(isFr), [isFr]);

  const engine = useMemo(
    () => createImageOcrEngine({ isFr, lang }),
    [isFr, lang]
  );

  const {
    inputFile,
    result,
    isProcessing,
    progress,
    error,
    handleFileSelect,
    handleExecute,
    handleReset: handleWorkflowReset,
    setError,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: [
      'image/*',
      '.jpg',
      '.jpeg',
      '.png',
      '.webp',
      '.bmp',
      '.tiff',
      '.tif',
      '.gif',
    ],
    maxFileSizeBytes: 20 * 1024 * 1024,
    toolSlug: 'ocr',
    category: 'utilities',
    autoConsumeHandoff: true,
  });

  const ocrResult = useMemo(() => {
    if (!result?.data || !inputFile) return null;
    const meta = (result.metadata as Record<string, any>) ?? {};
    const text = (meta.text as string) || '';
    const stats = calculateOcrStats(text);
    const words = (meta.wordCount as number) ?? stats.wordCount;
    const chars = (meta.charCount as number) ?? stats.charCount;
    const sizeAfter = result.resultSize ?? result.data.size;

    return {
      blob: result.data,
      filename: result.filename,
      sizeAfter,
      sizeBefore: result.originalSize ?? inputFile.size,
      text,
      wordCount: words,
      charCount: chars,
      method: meta.method as string | undefined,
      metadataText: `${words} ${isFr ? 'mots' : 'words'} · ${chars} ${isFr ? 'caractères' : 'characters'} · ${formatBytes(sizeAfter)}`,
    };
  }, [result, inputFile, isFr]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setIsDragging(false);
    setIsNextActionOpen(false);
  }, [handleWorkflowReset]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inputFile && !isProcessing && !result) {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputFile, isProcessing, result, handleReset]);

  const handleExtract = useCallback(async () => {
    if (!inputFile || isProcessing) return;
    await handleExecute();
  }, [inputFile, isProcessing, handleExecute]);

  const handleDownload = useCallback(() => {
    if (!ocrResult) return;
    downloadBlob(ocrResult.blob, ocrResult.filename);
  }, [ocrResult]);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) handleFileSelect(dropped);
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const title = t.tools['ocr']?.title ?? 'OCR — Image to Text';
  const desc =
    t.tools['ocr']?.description ??
    'Extraire le texte de vos images et scans haute fidélité avec reconnaissance optique OCR.';

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.tools, title]}
      title={title}
      description={desc}
      seoSlug="ocr"
    >
      <ToolWorkspace noGrid>
        <div className="w-full">
          {/* Error Banner */}
          <OcrErrorBanner
            error={error}
            onClear={() => setError(null)}
            closeLabel={isFr ? 'Fermer' : 'Close'}
          />

          {/* Unified 4-Scene Conversion Flow */}
          <AnimatePresence mode="wait">
            {/* ─── SCÈNE 1 : DÉPÔT INITIAL CADRÉ (ConversionDropzone) ─── */}
            {!inputFile && !result && !isProcessing && (
              <div className="w-full max-w-5xl mx-auto" key="dropzone-scene">
                <ConversionDropzone
                  sourceFormat={sourceFormat}
                  accept="image/*,.jpg,.jpeg,.png,.webp,.bmp,.tiff,.tif,.gif"
                  title={
                    isFr
                      ? 'Glissez-déposez votre image ou document scanné'
                      : 'Drag and drop your image or scanned document'
                  }
                  description={
                    isFr
                      ? "ou cliquez pour parcourir vos fichiers (JPG, PNG, WEBP, TIFF, BMP, GIF) et extraire l'intégralité du texte en haute précision."
                      : 'or click to browse your files (JPG, PNG, WEBP, TIFF, BMP, GIF) and extract full text with high accuracy.'
                  }
                  buttonLabel={isFr ? 'Sélectionner une image' : 'Select an image'}
                  isDragging={isDragging}
                  onFileSelected={handleFileSelect}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                />
              </div>
            )}

            {/* ─── SCÈNE 2 : ATELIER STAGING NOBLE (ConversionStaging) ─── */}
            {inputFile && !result && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={inputFile}
                targetFileName={
                  inputFile.name.replace(/\.[^/.]+$/, '') +
                  (isFr ? '_texte.txt' : '_text.txt')
                }
                targetSubLabel={targetFormat.subLabel}
                optionsSlot={
                  <OcrLanguageSelector
                    lang={lang}
                    onLangChange={setLang}
                    disabled={isProcessing}
                    supportedLanguages={supportedLanguages}
                    ariaLabel={tc.languageLabel ?? (isFr ? 'Langue du document' : 'Document language')}
                  />
                }
                convertBtnLabel={tc.extractBtn ?? (isFr ? 'Extraire le texte (OCR)' : 'Extract Text (OCR)')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? "Changer d'image" : 'Change image')}
                onConvert={handleExtract}
                onReset={handleReset}
              />
            )}

            {/* ─── SCÈNE 3 : CONDUIT CINÉTIQUE (ConversionConduit) ─── */}
            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={inputFile?.name}
                statusLabel={
                  progress.percent > 0
                    ? isFr
                      ? `Reconnaissance optique du texte... ${progress.percent}%`
                      : `Optical text recognition... ${progress.percent}%`
                    : tc.extracting ??
                      (isFr
                        ? "Extraction du texte de l'image par OCR..."
                        : 'Extracting text from image via OCR...')
                }
              />
            )}

            {/* ─── SCÈNE 4 : RÉSULTAT ET INSPECTION DU TEXTE (ConversionResult) ─── */}
            {ocrResult && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={ocrResult.filename}
                resultFileSize={ocrResult.sizeAfter}
                resultMetadataText={ocrResult.metadataText}
                downloadBtnLabel={tc.downloadTxt ?? (isFr ? 'Télécharger le fichier .txt' : 'Download .txt file')}
                downloadBtnColor="#18181b"
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Scanner une autre image' : 'Scan another image')}
                onDownload={handleDownload}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
              >
                <div className="w-full max-w-4xl mx-auto mt-6 text-left">
                  <CodeWorkspace
                    value={ocrResult.text}
                    mode="preview"
                    format="txt"
                    formatLabel={isFr ? 'Texte extrait · OCR' : 'Extracted text · OCR'}
                    downloadFilename={ocrResult.filename}
                    onDownload={handleDownload}
                    minHeight="280px"
                    maxHeight="460px"
                  />
                </div>
              </ConversionResult>
            )}
          </AnimatePresence>

          {/* Continuum Modal */}
          <DocumentNextActionModal
            toolId="ocr"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={ocrResult?.blob}
            resultFilename={ocrResult?.filename}
            formatType="txt"
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
