import React, { useState } from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { useHtmlFormatterWorkflow } from '@/hooks/use-html-formatter-workflow';
import {
  HtmlFormatterTopBar,
  HtmlFormatterWorkbench,
  HtmlPreviewModal,
} from '@/components/html-formatter';

export default function HtmlFormatter() {
  const { t, isFr } = useLocale();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const title =
    t.tools['html-formatter']?.title ??
    (isFr ? 'Formateur & Minificateur HTML' : 'HTML Formatter & Minifier');
  const desc =
    t.tools['html-formatter']?.description ??
    (isFr
      ? 'Formatez ou minifiez votre code HTML avec nettoyage de la syntaxe, contrôle de l’indentation et prévisualisation directe.'
      : 'Format or minify HTML with syntax cleanup, indentation control, and live sandbox preview.');

  const {
    input,
    mode,
    setMode,
    indent,
    setIndent,
    stripComments,
    setStripComments,
    wordWrap,
    setWordWrap,
    isDragOver,
    setIsDragOver,
    output,
    metrics,
    issues,
    hasContent,
    handleInputChange,
    handleDownload,
    handleFileUpload,
  } = useHtmlFormatterWorkflow();

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.textCode, title]}
      title={title}
      description={desc}
      seoSlug="html-formatter"
    >
      <div className="w-full space-y-4">
        {/* Barre de commande supérieure épurée */}
        <HtmlFormatterTopBar
          mode={mode}
          indent={indent}
          stripComments={stripComments}
          hasContent={hasContent}
          output={output}
          onSetMode={setMode}
          onSetIndent={setIndent}
          onToggleStripComments={setStripComments}
          onOpenPreview={() => setIsPreviewOpen(true)}
          onDownload={handleDownload}
        />

        {/* Atelier double volet */}
        <HtmlFormatterWorkbench
          input={input}
          hasContent={hasContent}
          wordWrap={wordWrap}
          onToggleWordWrap={setWordWrap}
          isDragOver={isDragOver}
          mode={mode}
          output={output}
          metrics={metrics}
          issues={issues}
          onInputChange={handleInputChange}
          onFileUpload={handleFileUpload}
          setIsDragOver={setIsDragOver}
        />

        {/* Simulateur Multi-Device en Modal Dédiée */}
        <HtmlPreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          html={output || input}
          isFr={isFr}
        />
      </div>
    </ToolPageLayout>
  );
}
