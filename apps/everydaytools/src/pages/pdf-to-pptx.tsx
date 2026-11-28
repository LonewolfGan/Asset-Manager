import { useState, useMemo } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToast } from '@/hooks/use-toast';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPdfToPptxEngine } from '@/engine/engines/pdf-to-pptx-engine';
import {
  getSourceFormat,
  getTargetFormat,
  type PdfToPptxExecuteOptions,
} from '@/lib/pdf-to-pptx-logic';
import { downloadBlob } from '@/lib/download';
import {
  PdfToPptxScenes,
  PdfToPptxOptionsComponent,
} from '@/components/pdf-to-pptx';

export default function PdfToPptx() {
  const { t, isFr } = useLocale();
  const { toast } = useToast();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const [options, setOptions] = useState<PdfToPptxExecuteOptions>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () =>
      createPdfToPptxEngine({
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
    handleReset,
  } = useToolWorkflow<File, Blob>({
    engine,
    toolSlug: 'pdf-to-pptx',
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

  const pageTitle =
    t.tools['pdf-to-pptx']?.title ??
    (isFr ? 'PDF en PowerPoint' : 'PDF to PowerPoint');
  const pageDesc =
    t.tools['pdf-to-pptx']?.description ??
    (isFr
      ? 'Convertissez vos documents PDF en présentations Microsoft PowerPoint éditables (.pptx).'
      : 'Convert PDF documents into editable Microsoft PowerPoint presentations (.pptx).');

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
          currentSlug="pdf-to-pptx"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="pdf-to-pptx"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PdfToPptxScenes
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
              <PdfToPptxOptionsComponent
                options={options}
                onChange={setOptions}
                isFr={isFr}
                file={inputFile}
              />
            }
            onConvert={handleConvert}
            onReset={handleReset}
            result={result}
            onDownload={handleDownload}
            onOpenNextActions={() => setIsNextActionOpen(true)}
            isFr={isFr}
          />

          {/* Modal Continuum pour actions suivantes */}
          <DocumentNextActionModal
            toolId="pdf-to-pptx"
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
