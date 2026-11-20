import { useState, useMemo } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createEpubToWordEngine } from '@/engine/engines/epub-to-word-engine';
import {
  getSourceFormat,
  getTargetFormat,
  triggerDownload,
  type EpubToWordOptions,
} from '@/lib/epub-to-word-logic';
import {
  EpubToWordScenes,
  EpubToWordOptionsComponent,
} from '@/components/epub-to-word';

export default function EpubToWord() {
  const { t, isFr } = useLocale();

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr);

  const [options, setOptions] = useState<EpubToWordOptions>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () =>
      createEpubToWordEngine({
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
    toolSlug: 'epub-to-word',
    category: 'documents',
    acceptedMimeTypes: ['.epub', 'application/epub+zip'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const pageTitle = t.tools['epub-to-word']?.title ?? (isFr ? 'EPUB en Word' : 'EPUB to Word');
  const pageDesc =
    t.tools['epub-to-word']?.description ??
    (isFr
      ? 'Convertissez vos livres électroniques EPUB en documents Microsoft Word (.docx) modifiables.'
      : 'Convert EPUB e-books into editable Microsoft Word (.docx) documents.');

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
          currentSlug="epub-to-word"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="epub-to-word"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <EpubToWordScenes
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
              <EpubToWordOptionsComponent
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
          {result && (
            <DocumentNextActionModal
              toolId="epub-to-word"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.data}
              resultFilename={result.filename}
              formatType="docx"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
