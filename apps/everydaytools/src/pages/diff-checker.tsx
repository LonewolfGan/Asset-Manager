import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { useDiffCheckerWorkflow } from '@/hooks/use-diff-checker-workflow';
import { DiffCheckerTopBar } from '@/components/diff-checker/DiffCheckerTopBar';
import { DiffCheckerTelemetry } from '@/components/diff-checker/DiffCheckerTelemetry';
import { DiffWorkbench } from '@/components/diff-checker/DiffWorkbench';

export default function DiffChecker() {
  const { t, isFr } = useLocale();
  const title = t.tools['diff-checker']?.title ?? 'Text Diff Checker';
  const desc =
    t.tools['diff-checker']?.description ??
    'Compare two text documents or code snippets to highlight line-by-line differences and modifications.';

  const {
    textA,
    textB,
    history,
    viewMode,
    setViewMode,
    sourceWordWrap,
    setSourceWordWrap,
    outputWordWrap,
    setOutputWordWrap,
    wordWrap,
    setWordWrap,
    ignoreWhitespace,
    setIgnoreWhitespace,
    ignoreCase,
    setIgnoreCase,
    activeChangeIndex,
    changeRefs,
    diffScrollContainerRef,
    editorHeight,
    isDragOverOriginal,
    setIsDragOverOriginal,
    isDragOverModified,
    setIsDragOverModified,
    handleUpdateOriginal,
    handleUpdateModified,
    handleUndo,
    handleSwap,
    handleClear,
    handleFileUpload,
    scrollToChange,
    diffResult,
    changedLineIndices,
    unifiedPatchText,
    handleDownloadPatch,
    handleDownloadOriginal,
    handleDownloadModified,
    hasContent,
    hasDiffs,
  } = useDiffCheckerWorkflow(isFr);

  const activeLineIndex = changedLineIndices[activeChangeIndex] ?? -1;
  const handleSelectLine = (lineIdx: number) => {
    const changeIdx = changedLineIndices.indexOf(lineIdx);
    if (changeIdx !== -1) {
      scrollToChange(changeIdx);
    }
  };

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.textCode, title]}
      title={title}
      description={desc}
      seoSlug="diff-checker"
    >
      <div className="w-full space-y-3">
        {/* Barre de commande supérieure épurée */}
        <DiffCheckerTopBar
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          ignoreWhitespace={ignoreWhitespace}
          onToggleIgnoreWhitespace={() => setIgnoreWhitespace(!ignoreWhitespace)}
          ignoreCase={ignoreCase}
          onToggleIgnoreCase={() => setIgnoreCase(!ignoreCase)}
          wordWrap={wordWrap}
          onToggleWordWrap={setWordWrap}
          hasDiffs={hasDiffs}
          activeChangeIndex={activeChangeIndex}
          totalChanges={changedLineIndices.length}
          onScrollToChange={scrollToChange}
          hasContent={hasContent}
          unifiedPatchText={unifiedPatchText}
          onDownloadPatch={handleDownloadPatch}
          onDownloadOriginal={handleDownloadOriginal}
          onDownloadModified={handleDownloadModified}
          isFr={isFr}
        />

        {/* Bandeau de télémétrie du diff */}
        {hasContent && (
          <DiffCheckerTelemetry stats={diffResult.stats} isFr={isFr} />
        )}

        {/* Atelier principal avec redimensionnement vertical */}
        <DiffWorkbench
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          textA={textA}
          textB={textB}
          onUpdateOriginal={handleUpdateOriginal}
          onUpdateModified={handleUpdateModified}
          onFileUpload={handleFileUpload}
          onSwap={handleSwap}
          hasContent={hasContent}
          sourceWordWrap={sourceWordWrap}
          onToggleSourceWordWrap={setSourceWordWrap}
          outputWordWrap={outputWordWrap}
          onToggleOutputWordWrap={setOutputWordWrap}
          wordWrap={wordWrap}
          onToggleWordWrap={setWordWrap}
          isDragOverOriginal={isDragOverOriginal}
          onDragOverOriginal={setIsDragOverOriginal}
          isDragOverModified={isDragOverModified}
          onDragOverModified={setIsDragOverModified}
          diffLines={diffResult.lines}
          activeLineIndex={activeLineIndex}
          onSelectLine={handleSelectLine}
          changeRefs={changeRefs}
          scrollContainerRef={diffScrollContainerRef}
          isFr={isFr}
        />
      </div>
    </ToolPageLayout>
  );
}
