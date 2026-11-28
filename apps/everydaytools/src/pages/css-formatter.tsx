import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { useCssFormatterWorkflow } from '@/hooks/use-css-formatter-workflow';
import { CssFormatterToolbar } from '@/components/css-formatter/CssFormatterToolbar';
import { CssFormatterWorkbench } from '@/components/css-formatter/CssFormatterWorkbench';

export default function CssFormatter() {
  const { t, isFr } = useLocale();

  const title =
    t.tools['css-formatter']?.title ??
    (isFr ? 'Formateur & Minificateur CSS' : 'CSS Formatter & Minifier');
  const desc =
    t.tools['css-formatter']?.description ??
    (isFr
      ? 'Minifiez vos feuilles de style pour un chargement rapide ou formatez votre CSS compressé en blocs lisibles.'
      : 'Minify stylesheets for fast loading or format compressed CSS into clean, readable style blocks.');

  const {
    input,
    output,
    mode,
    setMode,
    indent,
    setIndent,
    stripComments,
    setStripComments,
    sortProperties,
    setSortProperties,
    wordWrap,
    setWordWrap,
    isDragOver,
    setIsDragOver,
    metrics,
    issues,
    hasContent,
    handleInputChange,
    handleLoadSample,
    handleFileUpload,
    handleDownload,
  } = useCssFormatterWorkflow({ isFr });

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.textCode, title]}
      title={title}
      description={desc}
      seoSlug="css-formatter"
    >
      <div className="w-full space-y-4">
        {/* Barre de commande supérieure épurée */}
        <CssFormatterToolbar
          mode={mode}
          indent={indent}
          sortProperties={sortProperties}
          stripComments={stripComments}
          hasContent={hasContent}
          output={output}
          isFr={isFr}
          onSetMode={setMode}
          onSetIndent={setIndent}
          onToggleSortProperties={setSortProperties}
          onToggleStripComments={setStripComments}
          onDownload={handleDownload}
        />

        {/* Atelier double volet (Source CSS & CSS Formaté/Minifié) */}
        <CssFormatterWorkbench
          input={input}
          setInput={handleInputChange}
          wordWrap={wordWrap}
          setWordWrap={setWordWrap}
          isDragOver={isDragOver}
          setIsDragOver={setIsDragOver}
          metrics={metrics}
          issues={issues}
          hasContent={hasContent}
          mode={mode}
          output={output}
          isFr={isFr}
          onFileUpload={handleFileUpload}
          onLoadSample={handleLoadSample}
        />
      </div>
    </ToolPageLayout>
  );
}
