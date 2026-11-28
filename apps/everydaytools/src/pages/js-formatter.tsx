import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { useJsFormatterWorkflow } from '@/hooks/use-js-formatter-workflow';
import { JsFormatterWorkbench } from '@/components/js-formatter/JsFormatterWorkbench';

export default function JsFormatter() {
  const { t, isFr } = useLocale();
  const title = t.tools['js-formatter']?.title ?? (isFr ? 'Embellisseur JS & TS' : 'JS / TS Beautifier');
  const desc =
    t.tools['js-formatter']?.description ??
    (isFr
      ? 'Formatez et nettoyez le code source JavaScript et TypeScript avec une indentation et un espacement standardisés.'
      : 'Format and clean JavaScript and TypeScript source code with standardized indentation and spacing.');

  const {
    input,
    history,
    mode,
    setMode,
    language,
    setLanguage,
    indent,
    setIndent,
    semicolons,
    setSemicolons,
    quotes,
    setQuotes,
    stripComments,
    setStripComments,
    wordWrap,
    setWordWrap,
    outputView,
    setOutputView,
    executionLogs,
    setExecutionLogs,
    executionTime,
    setExecutionTime,
    editorHeight,
    isDragOver,
    setIsDragOver,
    output,
    metrics,
    issues,
    hasContent,
    handleInputChange,
    handleLoadSample,
    handleUndo,
    handleRunCode,
    handleDownload,
    handleClear,
    handleFileUpload,
  } = useJsFormatterWorkflow();

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.textCode, title]}
      title={title}
      description={desc}
      seoSlug="js-formatter"
    >
      <div className="w-full space-y-4">
        <JsFormatterWorkbench
          input={input}
          onInputChange={handleInputChange}
          mode={mode}
          setMode={setMode}
          language={language}
          setLanguage={setLanguage}
          indent={indent}
          setIndent={setIndent}
          semicolons={semicolons}
          setSemicolons={setSemicolons}
          quotes={quotes}
          setQuotes={setQuotes}
          stripComments={stripComments}
          setStripComments={setStripComments}
          wordWrap={wordWrap}
          setWordWrap={setWordWrap}
          outputView={outputView}
          setOutputView={setOutputView}
          executionLogs={executionLogs}
          setExecutionLogs={setExecutionLogs}
          executionTime={executionTime}
          setExecutionTime={setExecutionTime}
          isDragOver={isDragOver}
          setIsDragOver={setIsDragOver}
          output={output}
          metrics={metrics}
          issues={issues}
          hasContent={hasContent}
          onRunCode={handleRunCode}
          onDownload={handleDownload}
          onClear={handleClear}
          onFileUpload={handleFileUpload}
          onLoadSample={handleLoadSample}
          isFr={isFr}
        />
      </div>
    </ToolPageLayout>
  );
}
