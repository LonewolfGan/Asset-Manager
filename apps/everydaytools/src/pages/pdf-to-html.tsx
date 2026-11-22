import { useState, useMemo, useEffect } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  DocumentNextActionModal,
  TextPreviewDialog,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToast } from '@/hooks/use-toast';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPdfToHtmlEngine } from '@/engine/engines/pdf-to-html-engine';
import {
  getSourceFormat,
  getTargetFormat,
  type PdfToHtmlExecuteOptions,
} from '@/lib/pdf-to-html-logic';
import { downloadBlob } from '@/lib/download';
import {
  PdfToHtmlScenes,
  PdfToHtmlOptionsComponent,
} from '@/components/pdf-to-html';

export default function PdfToHtml() {
  const { t, isFr } = useLocale();
  const { toast } = useToast();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const options = useMemo<PdfToHtmlExecuteOptions>(() => ({}), []);
  const [isDragging, setIsDragging] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [htmlOutput, setHtmlOutput] = useState<string>('');

  const engine = useMemo(
    () =>
      createPdfToHtmlEngine({
        ...options,
        isFr,
      }),
    [options, isFr]
  );

  const {
    inputFile,
    result,
    isProcessing,
    handleFileSelect,
    handleExecute,
    handleReset: baseReset,
  } = useToolWorkflow<File, Blob>({
    engine,
    toolSlug: 'pdf-to-html',
    category: 'documents',
    acceptedMimeTypes: ['application/pdf', '.pdf'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
    onError: (err) => {
      toast({
        variant: 'destructive',
        title: isFr ? 'Erreur de conversion' : 'Conversion error',
        description: typeof err === 'string' ? err : err.message,
      });
    },
  });

  useEffect(() => {
    if (result?.data) {
      result.data
        .text()
        .then((txt) => setHtmlOutput(txt))
        .catch(() => setHtmlOutput(''));
    } else {
      setHtmlOutput('');
    }
  }, [result]);

  const handleReset = () => {
    setHtmlOutput('');
    setIsPreviewOpen(false);
    baseReset();
  };

  const pageTitle =
    t.tools['pdf-to-html']?.title ??
    (isFr ? 'PDF en HTML' : 'PDF to HTML');
  const pageDesc =
    t.tools['pdf-to-html']?.description ??
    (isFr
      ? 'Convertissez vos documents PDF en pages web HTML5 interactives et responsives.'
      : 'Convert PDF documents into interactive, responsive HTML5 webpages.');

  const isStaged = Boolean(inputFile) && !result && !isProcessing;
  const isCompleted = Boolean(result) && !isProcessing;

  const handleConvert = () => {
    if (!inputFile) return;
    handleExecute();
  };

  const handleDownload = () => {
    if (result) {
      downloadBlob(result.data, result.filename);
    }
  };

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.pdf, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="pdf-to-html"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="pdf-to-html"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PdfToHtmlScenes
            isStaged={isStaged}
            isCompleted={isCompleted}
            isProcessing={isProcessing}
            sourceFormat={sourceFormat}
            targetFormat={targetFormat}
            stagedFile={inputFile}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileSelected={handleFileSelect}
            optionsSlot={
              <PdfToHtmlOptionsComponent
                isFr={isFr}
                file={inputFile}
              />
            }
            onConvert={handleConvert}
            onReset={handleReset}
            result={result}
            onDownload={handleDownload}
            onOpenPreview={() => setIsPreviewOpen(true)}
            onOpenNextActions={() => setIsNextActionOpen(true)}
            isFr={isFr}
          />

          {/* Dialogue de prévisualisation du code HTML */}
          <TextPreviewDialog
            open={isPreviewOpen}
            onOpenChange={setIsPreviewOpen}
            filename={result?.filename ?? 'document.html'}
            text={htmlOutput}
            onDownload={handleDownload}
            downloadLabel={isFr ? 'Télécharger' : 'Download'}
            formatTag="HTML5"
          />

          {/* Modal Continuum pour actions suivantes */}
          <DocumentNextActionModal
            toolId="pdf-to-html"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={result?.data}
            resultFilename={result?.filename}
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
