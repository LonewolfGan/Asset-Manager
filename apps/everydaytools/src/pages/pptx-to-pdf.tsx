import { useState, useMemo } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  NextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPptxToPdfEngine } from '@/engine/engines/pptx-to-pdf-engine';
import {
  getSourceFormat,
  getTargetFormat,
  triggerDownload,
  type PptxToPdfOptions,
} from '@/lib/pptx-to-pdf-logic';
import {
  PptxToPdfScenes,
  PptxToPdfOptionsComponent,
} from '@/components/pptx-to-pdf';

export default function PptxToPdf() {
  const { t, isFr } = useLocale();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const [options, setOptions] = useState<PptxToPdfOptions>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () =>
      createPptxToPdfEngine({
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
    toolSlug: 'pptx-to-pdf',
    category: 'pdf',
    acceptedMimeTypes: [
      '.pptx',
      '.ppt',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-powerpoint',
    ],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const pageTitle = t.tools['pptx-to-pdf']?.title ?? (isFr ? 'PowerPoint en PDF' : 'PowerPoint to PDF');
  const pageDesc =
    t.tools['pptx-to-pdf']?.description ??
    (isFr
      ? 'Convertissez vos présentations PowerPoint en documents PDF prêts à imprimer et faciles à partager.'
      : 'Convert PowerPoint presentations into print-ready, easily shareable PDF documents.');

  const isStaged = Boolean(inputFile) && !result && !isProcessing;
  const isCompleted = Boolean(result) && !isProcessing;

  const handleConvert = () => {
    if (!inputFile) return;
    handleExecute();
  };

  const handleDownload = () => {
    if (result) {
      triggerDownload(result.data, result.filename);
    }
  };

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.pdf, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="pptx-to-pdf"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="pptx-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PptxToPdfScenes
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
              <PptxToPdfOptionsComponent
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
          <NextActionModal
            toolId="pptx-to-pdf"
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
