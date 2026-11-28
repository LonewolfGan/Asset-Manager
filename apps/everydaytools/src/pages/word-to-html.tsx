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
} from '@/components/conversion';
import { DocumentNextActionModal } from '@/components/conversion/DocumentNextActionModal';
import { useWordToHtmlWorkflow } from '@/hooks/use-word-to-html-workflow';
import { useLocale } from '@/hooks/use-locale';

export default function WordToHtml() {
  const { isFr } = useLocale();
  const {
    t,
    tc,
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
  } = useWordToHtmlWorkflow();
  const { toast } = useToast();

  const handleCopyHtml = () => {
    if (!result?.textOutput) return;
    navigator.clipboard.writeText(result.textOutput);
    toast({
      title: isFr ? 'Code HTML copié !' : 'HTML code copied!',
      description: isFr ? 'Le code HTML est dans votre presse-papiers.' : 'HTML code copied to clipboard.',
    });
  };

  const pageTitle = t.tools['word-to-html']?.title ?? (isFr ? 'Word en HTML' : 'Word to HTML');
  const pageDesc =
    t.tools['word-to-html']?.description ??
    (isFr
      ? 'Convertissez vos documents Word en code HTML5 propre et prêt pour le web.'
      : 'Convert DOCX documents to clean, web-ready HTML code.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="word-to-html"
          isFr={isFr}
          getCurrentFile={() => file}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="word-to-html"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {/* Unified 4-Scene Conversion Flow */}
          <AnimatePresence mode="wait">
            {/* ─── SCENE 1 : ARCHITECTURAL DOUBLE-BEZEL UPLOAD BOX ─── */}
            {!file && !result && !isProcessing && (
              <ConversionDropzone
                sourceFormat={sourceFormat}
                title={isFr ? 'Glissez-déposez votre document Word' : 'Drag and drop your Word document'}
                description={
                  isFr
                    ? 'ou cliquez pour parcourir vos dossiers et convertir en balisage HTML5 sémantique (.html).'
                    : 'or click to browse your folders and convert to semantic HTML5 markup (.html).'
                }
                buttonLabel={isFr ? 'Sélectionner un fichier' : 'Select a file'}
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
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en HTML' : 'Convert to HTML')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de fichier' : 'Change file')}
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
                statusLabel={tc.converting ?? (isFr ? 'Génération du code HTML sémantique en cours...' : 'Generating semantic HTML code...')}
              />
            )}

            {/* ─── SCENE 4 : HEROIC UNBOXED RESULT ─── */}
            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.sizeAfter}
                resultMetadataText={`${result.textOutput ? result.textOutput.split('\n').length : 0} ${isFr ? 'lignes' : 'lines'} · ${result.textOutput.length} ${isFr ? 'caractères' : 'chars'}`}
                downloadBtnLabel={tc.downloadHtml ?? (isFr ? 'Télécharger le code HTML' : 'Download HTML code')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre document' : 'Convert another document')}
                onDownload={handleDownload}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
                onCopy={handleCopyHtml}
                copyLabel={tc.copyHtml ?? (isFr ? 'Copier le code' : 'Copy code')}
                onPreview={() => setPreviewOpen(true)}
                previewLabel={isFr ? 'Aperçu du code HTML' : 'Preview HTML code'}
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
              downloadLabel={tc.downloadHtml ?? (isFr ? 'Télécharger le fichier HTML' : 'Download HTML file')}
              copyLabel={tc.copyHtml ?? (isFr ? 'Copier le code' : 'Copy code')}
              copiedLabel={tc.copiedHtml ?? (isFr ? 'Copié !' : 'Copied!')}
              formatTag="HTML5 · UTF-8"
            />
          )}

          {/* Document Next Action Modal */}
          {result && (
            <DocumentNextActionModal
              toolId="word-to-html"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.blob}
              resultFilename={result.filename}
              formatType="html"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
