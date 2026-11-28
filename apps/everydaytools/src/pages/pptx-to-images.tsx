import { useState, useMemo } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  NextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPptxToImagesEngine } from '@/engine/engines/pptx-to-images-engine';
import {
  getSourceFormat,
  getTargetFormat,
  type PptxToImagesExecuteOptions,
} from '@/lib/pptx-to-images-logic';
import { downloadBlob } from '@/lib/download';
import {
  PptxToImagesScenes,
  PptxToImagesOptionsComponent,
} from '@/components/pptx-to-images';

export default function PptxToImages() {
  const { t, isFr } = useLocale();

  const [options, setOptions] = useState<PptxToImagesExecuteOptions>({
    format: 'png',
    dpi: 150,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const sourceFormat = getSourceFormat(isFr);
  const targetFormat = getTargetFormat(isFr, options.format);

  const engine = useMemo(
    () =>
      createPptxToImagesEngine({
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
    toolSlug: 'pptx-to-images',
    category: 'images',
    acceptedMimeTypes: [
      '.pptx',
      '.ppt',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-powerpoint',
    ],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
  });

  const pageTitle =
    t.tools['pptx-to-images']?.title ??
    (isFr ? 'PowerPoint en Images' : 'PowerPoint to Images');
  const pageDesc =
    t.tools['pptx-to-images']?.description ??
    (isFr
      ? 'Convertissez et extrayez chaque diapositive PowerPoint en images haute résolution (PNG ou JPG) dans une archive ZIP.'
      : 'Convert and extract every PowerPoint slide into high-resolution images (PNG or JPG) in a ZIP archive.');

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
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="pptx-to-images"
          isFr={isFr}
          getCurrentFile={() => inputFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="pptx-to-images"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <PptxToImagesScenes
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
              <PptxToImagesOptionsComponent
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
            toolId="pptx-to-images"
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
