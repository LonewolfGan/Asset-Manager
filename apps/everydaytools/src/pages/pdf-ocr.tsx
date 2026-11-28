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
import {
  PdfOcrLanguageSelector,
  PdfOcrErrorBanner,
} from '@/components/pdf-ocr';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPdfOcrEngine } from '@/engine/engines/pdf-ocr-engine';
import {
  getSourceFormat,
  getTargetFormat,
  getSupportedLanguages,
  calculateOcrStats,
} from '@/lib/pdf-ocr-logic';

export default function PdfOcr() {
  const { t, isFr } = useLocale();
  const tc = t.pdfOcr;

  const [lang, setLang] = useState('eng+fra');
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);
  const supportedLanguages = useMemo(
    () => getSupportedLanguages(isFr, tc),
    [isFr, tc]
  );

  const engine = useMemo(
    () => createPdfOcrEngine({ isFr, lang }),
    [isFr, lang]
  );

  const {
    inputFile,
    result,
    isProcessing,
    error,
    handleFileSelect,
    handleExecute,
    handleReset: handleWorkflowReset,
    setError,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: ['application/pdf', '.pdf'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    toolSlug: 'pdf-ocr',
    category: 'pdf',
    autoConsumeHandoff: true,
  });

  const ocrResult = useMemo(() => {
    if (!result?.data || !inputFile) return null;
    const meta = (result.metadata as Record<string, any>) ?? {};
    const text = (meta.text as string) || '';
    const stats = calculateOcrStats(text);
    const words = (meta.wordCount as number) ?? stats.wordCount;
    const chars = (meta.charCount as number) ?? stats.charCount;
    const pages = meta.totalPages as number | undefined;
    const sizeAfter = result.resultSize ?? result.data.size;

    return {
      blob: result.data,
      filename: result.filename,
      sizeAfter,
      sizeBefore: result.originalSize ?? inputFile.size,
      textOutput: text,
      wordCount: words,
      charCount: chars,
      totalPages: pages,
      method: meta.method as string | undefined,
      metadataText: `${words} ${isFr ? 'mots' : 'words'} · ${chars} ${isFr ? 'caractères' : 'characters'}${
        pages ? ` · ${pages} page${pages > 1 ? 's' : ''}` : ''
      } · ${formatBytes(sizeAfter)}`,
    };
  }, [result, inputFile, isFr]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setIsNextActionOpen(false);
    setIsDragging(false);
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

  const handleConvert = useCallback(async () => {
    if (!inputFile || isProcessing) return;
    await handleExecute();
  }, [inputFile, isProcessing, handleExecute]);

  const handleDownload = useCallback(() => {
    if (!ocrResult) return;
    downloadBlob(ocrResult.blob, ocrResult.filename);
    setTimeout(() => setIsNextActionOpen(true), 450);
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

  const title = t.tools['pdf-ocr']?.title ?? 'PDF OCR : Scanned Document to Text';
  const desc =
    t.tools['pdf-ocr']?.description ??
    'Extraire le texte éditable de vos documents PDF scannés grâce à la reconnaissance optique de caractères (OCR).';

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.pdf, title]}
      title={title}
      description={desc}
      seoSlug="pdf-ocr"
    >
      <ToolWorkspace noGrid>
        <div className="w-full">
          {/* Bandeau d'erreur */}
          <PdfOcrErrorBanner
            error={error}
            onDismiss={() => setError(null)}
            isFr={isFr}
          />

          {/* Flux de conversion en 4 scènes harmonisé */}
          <AnimatePresence mode="wait">
            {/* ─── SCÈNE 1 : DÉPÔT INITIAL CADRÉ (ConversionDropzone) ─── */}
            {!inputFile && !result && !isProcessing && (
              <div className="w-full max-w-5xl mx-auto" key="dropzone-scene">
                <ConversionDropzone
                  sourceFormat={sourceFormat}
                  accept=".pdf,application/pdf"
                  title={isFr ? 'Glissez-déposez votre document PDF scanné' : 'Drag and drop your scanned PDF document'}
                  description={
                    isFr
                      ? "ou cliquez pour parcourir vos fichiers et extraire l'intégralité du texte en texte brut (.txt) par reconnaissance optique."
                      : 'or click to browse your files and extract all text to raw text (.txt) with optical recognition.'
                  }
                  buttonLabel={isFr ? 'Sélectionner un document PDF' : 'Select a PDF document'}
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
                targetFileName={inputFile.name.replace(/\.[^/.]+$/, '') + (isFr ? '_texte.txt' : '_text.txt')}
                targetSubLabel={targetFormat.subLabel}
                optionsSlot={
                  <PdfOcrLanguageSelector
                    lang={lang}
                    onLangChange={setLang}
                    disabled={isProcessing}
                    supportedLanguages={supportedLanguages}
                    ariaLabel={tc.language ?? (isFr ? 'Langue du document' : 'Document language')}
                  />
                }
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Extraire le texte (OCR)' : 'Extract Text (OCR)')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de document' : 'Change document')}
                onConvert={handleConvert}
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
                  tc.converting ??
                  (isFr ? 'Reconnaissance optique du texte en cours...' : 'Optical text recognition in progress...')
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
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Scanner un autre PDF' : 'Scan another PDF')}
                onDownload={handleDownload}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
              >
                {/* Surface d'inspection et copie directe du texte extrait */}
                <div className="w-full max-w-4xl mx-auto mt-8 text-left">
                  <CodeWorkspace
                    mode="preview"
                    value={ocrResult.textOutput}
                    format="txt"
                    formatLabel={`OCR PDF · ${ocrResult.totalPages ? `${ocrResult.totalPages} page${ocrResult.totalPages > 1 ? 's' : ''}` : 'TXT'}`}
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
            toolId="pdf-ocr"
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
