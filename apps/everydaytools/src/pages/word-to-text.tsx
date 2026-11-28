import React from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useToast } from '@/hooks/use-toast';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  TextPreviewDialog,
  ReciprocalTitle,
  DocumentNextActionModal,
} from '@/components/conversion';
import { useWordToTextWorkflow } from '@/hooks/use-word-to-text-workflow';
import { useLocale } from '@/hooks/use-locale';

export default function WordToText() {
  const { t, isFr } = useLocale();
  const tc = t.wordToText;
  const {
    sourceFormat,

    targetFormat,
    file,
    result,
    isProcessing,
    isDragging,
    previewOpen,
    setPreviewOpen,
    isNextActionOpen,
    setIsNextActionOpen,
    validateAndSetFile,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleReset,
    handleConvert,
    handleDownload,
  } = useWordToTextWorkflow({ isFr });
  const { toast } = useToast();

  const handleCopyText = () => {
    if (!result?.textOutput) return;
    navigator.clipboard.writeText(result.textOutput);
    toast({
      title: isFr ? 'Texte copié !' : 'Text copied!',
      description: isFr ? 'Le texte extrait est dans votre presse-papiers.' : 'Extracted text copied to clipboard.',
    });
  };

  const pageTitle =
    t.tools?.['word-to-text']?.title ?? (isFr ? 'Word en Texte' : 'Word to Text');
  const pageDesc =
    t.tools?.['word-to-text']?.description ??
    (isFr
      ? 'Extrayez le texte brut de documents Word (.docx, .doc) en toute sécurité.'
      : 'Extract plain text from Microsoft Word (.docx, .doc) documents securely.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="word-to-text"
          isFr={isFr}
          getCurrentFile={() => file}
          getCurrentText={() => result?.textOutput}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="word-to-text"
      hideRelatedTools
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {/* Unified 4-Scene Conversion Flow */}
          <AnimatePresence mode="wait">
            {/* ─── SCENE 1 : ARCHITECTURAL DOUBLE-BEZEL UPLOAD BOX ─── */}
            {!file && !result && !isProcessing && (
              <ConversionDropzone
                sourceFormat={sourceFormat}
                title={
                  isFr
                    ? 'Glissez-déposez votre document Word'
                    : 'Drag & drop your Word document'
                }
                description={
                  isFr
                    ? 'ou cliquez pour parcourir vos dossiers et extraire le texte brut épuré (.txt).'
                    : 'or click to browse your files and extract clean plain text (.txt).'
                }
                buttonLabel={
                  isFr ? 'Sélectionner un fichier Word' : 'Select Word file'
                }
                isDragging={isDragging}
                onFileSelected={validateAndSetFile}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              />
            )}

            {/* ─── SCENE 2 : STANDARDIZED ARCHITECTURAL STAGING ─── */}
            {file && !result && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={file}
                convertBtnLabel={
                  tc.convertBtn ?? (isFr ? 'Extraire le texte' : 'Extract text')
                }
                changeFileBtnLabel={
                  tc.convertAnother ?? (isFr ? 'Changer de fichier' : 'Change file')
                }
                onConvert={handleConvert}
                onReset={handleReset}
              />
            )}

            {/* ─── SCENE 3 : UNIFIED KINETIC CONDUIT ─── */}
            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={file?.name}
                statusLabel={
                  tc.converting ??
                  (isFr
                    ? 'Extraction du texte brut en cours...'
                    : 'Extracting plain text...')
                }
              />
            )}

            {/* ─── SCENE 4 : HEROIC UNBOXED RESULT ─── */}
            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.sizeAfter}
                downloadBtnLabel={
                  tc.downloadTxt ??
                  (isFr ? 'Télécharger le fichier texte' : 'Download text file')
                }
                resetBtnLabel={
                  tc.convertAnother ??
                  (isFr ? 'Convertir un autre document' : 'Convert another document')
                }
                onDownload={handleDownload}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
                onCopy={handleCopyText}
                copyLabel={tc.copyText ?? (isFr ? 'Copier le texte' : 'Copy text')}
                onPreview={() => setPreviewOpen(true)}
                previewLabel={isFr ? 'Aperçu du texte' : 'Preview text'}
              />
            )}
          </AnimatePresence>

          {/* Dedicated Text Preview Dialog */}
          {result && (
            <TextPreviewDialog
              open={previewOpen}
              onOpenChange={setPreviewOpen}
              filename={result.filename}
              text={result.textOutput}
              onDownload={handleDownload}
              downloadLabel={
                tc.downloadTxt ?? (isFr ? 'Télécharger le fichier TXT' : 'Download TXT file')
              }
              copyLabel={tc.copyText ?? (isFr ? 'Copier le texte' : 'Copy text')}
              copiedLabel={tc.copiedText ?? (isFr ? 'Copié !' : 'Copied!')}
              formatTag="TXT · UTF-8"
            />
          )}

          {/* Document Next Action Modal */}
          {result && (
            <DocumentNextActionModal
              toolId="word-to-text"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.blob}
              resultFilename={result.filename}
              formatType="txt"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
