import { useState, useMemo } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  NextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPdfToRtfEngine } from '@/engine/engines/pdf-to-rtf-engine';
import {
  getSourceFormat,
  getTargetFormat,
  triggerDownload,
  type PdfToRtfOptions,
} from '@/lib/pdf-to-rtf-logic';
import {
  PdfToRtfScenes,
  PdfToRtfOptionsComponent,
} from '@/components/pdf-to-rtf';

export default function PdfToRtf() {
  const { t, isFr } = useLocale();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const [options, setOptions] = useState<PdfToRtfOptions>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () =>
      createPdfToRtfEngine({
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
    toolSlug: 'pdf-to-rtf',
    category: 'documents',
    acceptedMimeTypes: ['.pdf', 'application/pdf'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const pageTitle = t.tools['pdf-to-rtf']?.title ?? (isFr ? 'PDF en RTF' : 'PDF to RTF');
  const pageDesc =
    t.tools['pdf-to-rtf']?.description ??
    (isFr
      ? 'Convertissez vos documents PDF en format texte enrichi (.rtf) compatible avec tous les traitements de texte.'
      : 'Convert PDF documents into Rich Text Format (.rtf) compatible with any word processor.');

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
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="pdf-to-rtf"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="pdf-to-rtf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PdfToRtfScenes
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
              <PdfToRtfOptionsComponent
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
            toolId="pdf-to-rtf"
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
