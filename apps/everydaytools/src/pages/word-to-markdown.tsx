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
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useWordToMarkdownWorkflow } from '@/hooks/use-word-to-markdown-workflow';

export default function WordToMarkdown() {
  const {
    t,
    tc,
    isFr,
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
  } = useWordToMarkdownWorkflow();
  const { toast } = useToast();

  const handleCopyMarkdown = () => {
    if (!result?.textOutput) return;
    navigator.clipboard.writeText(result.textOutput);
    toast({
      title: isFr ? 'Markdown copié !' : 'Markdown copied!',
      description: isFr ? 'Le texte Markdown est dans votre presse-papiers.' : 'Markdown content copied to clipboard.',
    });
  };

  const pageTitle = t.tools['word-to-markdown']?.title ?? (isFr ? 'Word en Markdown' : 'Word to Markdown');
  const pageDesc =
    t.tools['word-to-markdown']?.description ??
    (isFr
      ? 'Convertissez vos fichiers DOCX en syntaxe Markdown propre et lisible.'
      : 'Convert DOCX files to clean Markdown.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="word-to-markdown"
          isFr={isFr}
          getCurrentFile={() => file}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="word-to-markdown"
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
                    ? 'ou cliquez pour parcourir vos dossiers et convertir en syntaxe Markdown épurée (.md).'
                    : 'or click to browse your folders and convert to clean Markdown syntax (.md).'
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
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en Markdown' : 'Convert to Markdown')}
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
                statusLabel={tc.converting ?? (isFr ? 'Conversion du document en Markdown en cours...' : 'Converting document to Markdown...')}
              />
            )}

            {/* ─── SCENE 4 : HEROIC UNBOXED RESULT ─── */}
            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.sizeAfter}
                resultMetadataText={`${result.textOutput ? result.textOutput.split('\n').length : 0} ${isFr ? 'lignes' : 'lines'} · ${result.textOutput.length} ${isFr ? 'caractères' : 'chars'}`}
                downloadBtnLabel={tc.downloadMd ?? (isFr ? 'Télécharger le fichier Markdown' : 'Download Markdown file')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre document' : 'Convert another document')}
                onDownload={handleDownload}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
                onCopy={handleCopyMarkdown}
                copyLabel={tc.copyMd ?? (isFr ? 'Copier le Markdown' : 'Copy Markdown')}
                onPreview={() => setPreviewOpen(true)}
                previewLabel={isFr ? 'Aperçu Markdown' : 'Markdown preview'}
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
              downloadLabel={tc.downloadMd ?? (isFr ? 'Télécharger le fichier Markdown' : 'Download Markdown file')}
              copyLabel={tc.copyMd ?? (isFr ? 'Copier le Markdown' : 'Copy Markdown')}
              copiedLabel={tc.copiedMd ?? (isFr ? 'Copié !' : 'Copied!')}
              formatTag="Markdown · UTF-8"
            />
          )}

          {/* Continuum Modal */}
          {result && (
            <DocumentNextActionModal
              toolId="word-to-markdown"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.blob}
              resultFilename={result.filename}
              formatType="md"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
