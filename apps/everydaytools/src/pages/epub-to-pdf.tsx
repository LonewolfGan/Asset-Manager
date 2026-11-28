import { useState, useMemo } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  NextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createEpubToPdfEngine } from '@/engine/engines/epub-to-pdf-engine';
import {
  getSourceFormat,
  getTargetFormat,
  triggerDownload,
  type EpubToPdfOptions,
} from '@/lib/epub-to-pdf-logic';
import {
  EpubToPdfScenes,
  EpubToPdfOptionsComponent,
} from '@/components/epub-to-pdf';

export default function EpubToPdf() {
  const { t, isFr } = useLocale();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const [options, setOptions] = useState<EpubToPdfOptions>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () =>
      createEpubToPdfEngine({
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
    toolSlug: 'epub-to-pdf',
    category: 'pdf',
    acceptedMimeTypes: ['.epub', 'application/epub+zip'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const pageTitle = t.tools['epub-to-pdf']?.title ?? (isFr ? 'EPUB en PDF' : 'EPUB to PDF');
  const pageDesc =
    t.tools['epub-to-pdf']?.description ??
    (isFr
      ? 'Convertissez vos livres électroniques EPUB en documents PDF prêts à imprimer et faciles à partager.'
      : 'Convert EPUB e-books into print-ready, easily shareable PDF documents.');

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
          currentSlug="epub-to-pdf"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="epub-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <EpubToPdfScenes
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
              <EpubToPdfOptionsComponent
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
            toolId="epub-to-pdf"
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
