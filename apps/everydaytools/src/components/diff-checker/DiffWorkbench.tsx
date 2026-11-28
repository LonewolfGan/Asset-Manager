import React from 'react';
import { FileText, ArrowLeftRight, ArrowRight } from 'lucide-react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { PaneUploadTrigger } from '@workspace/ui/controls';
import { ActionTooltip } from '@/components/ui/tooltip';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { type DiffLine, type DiffViewMode } from '@/lib/diff-checker-logic';
import { DiffSplitView } from './DiffSplitView';
import { DiffUnifiedView } from './DiffUnifiedView';

export interface DiffWorkbenchProps {
  viewMode: DiffViewMode;
  onViewModeChange: (mode: DiffViewMode) => void;
  textA: string;
  textB: string;
  onUpdateOriginal: (val: string) => void;
  onUpdateModified: (val: string) => void;
  onFileUpload: (file: File, target: 'original' | 'modified') => void;
  onSwap: () => void;
  hasContent: boolean;
  editorHeight?: number;
  onHeightChange?: (height: number) => void;
  wordWrap?: boolean;
  onToggleWordWrap?: (wrap: boolean) => void;
  sourceWordWrap?: boolean;
  onToggleSourceWordWrap?: (wrap: boolean) => void;
  outputWordWrap?: boolean;
  onToggleOutputWordWrap?: (wrap: boolean) => void;
  isDragOverOriginal: boolean;
  onDragOverOriginal: (isOver: boolean) => void;
  isDragOverModified: boolean;
  onDragOverModified: (isOver: boolean) => void;
  diffLines: DiffLine[];
  activeLineIndex?: number;
  onSelectLine?: (lineIdx: number) => void;
  changeRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  isFr: boolean;
}

export function DiffWorkbench({
  viewMode,
  onViewModeChange,
  textA,
  textB,
  onUpdateOriginal,
  onUpdateModified,
  onFileUpload,
  onSwap,
  hasContent,
  editorHeight,
  wordWrap,
  onToggleWordWrap,
  sourceWordWrap,
  onToggleSourceWordWrap,
  outputWordWrap,
  onToggleOutputWordWrap,
  isDragOverOriginal,
  onDragOverOriginal,
  isDragOverModified,
  onDragOverModified,
  diffLines,
  activeLineIndex,
  onSelectLine,
  changeRefs,
  scrollContainerRef,
  isFr,
}: DiffWorkbenchProps) {
  const lineCountA = textA ? textA.split('\n').length : 0;
  const lineCountB = textB ? textB.split('\n').length : 0;
  const metricsA = textA
    ? `(${lineCountA} ${lineCountA > 1 ? (isFr ? 'lignes' : 'lines') : (isFr ? 'ligne' : 'line')})`
    : undefined;
  const metricsB = textB
    ? `(${lineCountB} ${lineCountB > 1 ? (isFr ? 'lignes' : 'lines') : (isFr ? 'ligne' : 'line')})`
    : undefined;

  const actualSourceWrap = sourceWordWrap ?? wordWrap ?? true;
  const actualOutputWrap = outputWordWrap ?? wordWrap ?? true;

  const handleSourceWrapToggle = onToggleSourceWordWrap
    ? () => onToggleSourceWordWrap(!actualSourceWrap)
    : onToggleWordWrap
    ? () => onToggleWordWrap(!actualSourceWrap)
    : undefined;

  const handleOutputWrapToggle = onToggleOutputWordWrap
    ? () => onToggleOutputWordWrap(!actualOutputWrap)
    : onToggleWordWrap
    ? () => onToggleWordWrap(!actualOutputWrap)
    : undefined;

  if (viewMode === 'edit') {
    return (
      <StudioWorkbenchSplit
        className="relative z-10 shadow-xs"
        height={editorHeight ?? 540}
        isFr={isFr}
        mobileLayout="tabs"
        mobileSourceLabel={isFr ? 'Original' : 'Original'}
        mobileOutputLabel={isFr ? 'Modifié' : 'Modified'}
        sourceTitle={isFr ? 'Texte Original' : 'Original Text'}
        sourceMetrics={metricsA}
        sourceUpload={{
          onFileSelect: (file) => onFileUpload(file, 'original'),
          accept: '.txt,.md,.js,.ts,.json,.css,.html,.py,.csv',
          label: isFr ? 'Importer' : 'Import',
          tooltipLabel: isFr ? 'Importer un fichier' : 'Import a file',
        }}
        sourceWrap={
          handleSourceWrapToggle
            ? {
                wrapped: actualSourceWrap,
                onToggle: handleSourceWrapToggle,
                label: isFr ? 'Retour à la ligne' : 'Word wrap',
              }
            : undefined
        }
        sourceContent={
          <div
            onDragOver={(e) => {
              e.preventDefault();
              onDragOverOriginal(true);
            }}
            onDragLeave={() => onDragOverOriginal(false)}
            onDrop={(e) => {
              e.preventDefault();
              onDragOverOriginal(false);
              const droppedFile = e.dataTransfer.files?.[0];
              if (droppedFile) onFileUpload(droppedFile, 'original');
            }}
            className={`flex-1 min-h-0 relative w-full overflow-hidden transition-colors ${
              isDragOverOriginal ? 'bg-zinc-100/50 dark:bg-zinc-800/50' : ''
            }`}
          >
            <StudioCodeEditor
              value={textA}
              onChange={onUpdateOriginal}
              wordWrap={actualSourceWrap}
              placeholder={
                isFr
                  ? 'Collez ou tapez votre texte original de référence ici...'
                  : 'Paste or type your reference original text here...'
              }
            />
          </div>
        }
        outputTitle={isFr ? 'Texte Modifié' : 'Modified Text'}
        outputMetrics={metricsB}
        outputActions={
          <div className="flex items-center gap-1.5">
            <ActionTooltip
              label={isFr ? 'Intervertir les deux textes' : 'Swap both texts'}
              side="bottom"
            >
              <button
                type="button"
                onClick={onSwap}
                disabled={!hasContent}
                className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 px-2 py-0.5 rounded transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span className="hidden sm:inline">{isFr ? 'Intervertir' : 'Swap'}</span>
              </button>
            </ActionTooltip>

            <PaneUploadTrigger
              onFileSelect={(file) => onFileUpload(file, 'modified')}
              accept=".txt,.md,.js,.ts,.json,.css,.html,.py,.csv"
              label={isFr ? 'Importer' : 'Import'}
              tooltipLabel={isFr ? 'Importer un fichier' : 'Import a file'}
            />

            {hasContent && (
              <button
                type="button"
                onClick={() => onViewModeChange('split')}
                className="px-2.5 py-1 text-xs font-medium rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors flex items-center gap-1 cursor-pointer active:scale-[0.98]"
              >
                <span>{isFr ? 'Comparer' : 'Compare'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        }
        outputWrap={
          handleOutputWrapToggle
            ? {
                wrapped: actualOutputWrap,
                onToggle: handleOutputWrapToggle,
                label: isFr ? 'Retour à la ligne' : 'Word wrap',
              }
            : undefined
        }
        outputContent={
          <div
            onDragOver={(e) => {
              e.preventDefault();
              onDragOverModified(true);
            }}
            onDragLeave={() => onDragOverModified(false)}
            onDrop={(e) => {
              e.preventDefault();
              onDragOverModified(false);
              const droppedFile = e.dataTransfer.files?.[0];
              if (droppedFile) onFileUpload(droppedFile, 'modified');
            }}
            className={`flex-1 min-h-0 relative w-full overflow-hidden transition-colors ${
              isDragOverModified ? 'bg-zinc-100/50 dark:bg-zinc-800/50' : ''
            }`}
          >
            <StudioCodeEditor
              value={textB}
              onChange={onUpdateModified}
              wordWrap={actualOutputWrap}
              placeholder={
                isFr
                  ? 'Collez ou tapez votre texte révisé ici...'
                  : 'Paste or type your revised text here...'
              }
            />
          </div>
        }
      />
    );
  }

  return (
    <StudioWorkbenchSplit
      className="relative z-10 shadow-xs"
      height={editorHeight ?? 540}
      isFr={isFr}
      mobileLayout="stack"
    >
      {!hasContent ? (
        <div
          style={{ height: `${editorHeight ?? 540}px` }}
          className="w-full flex flex-col items-center justify-center p-8 text-center text-zinc-400 dark:text-zinc-500"
        >
          <FileText className="w-12 h-12 mb-3 stroke-[1.2] opacity-40 text-zinc-400" />
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            {isFr ? 'Aucun texte à comparer pour le moment' : 'No text to compare yet'}
          </p>
          <p className="text-xs text-zinc-500 max-w-sm mb-4">
            {isFr
              ? 'Collez vos textes originaux et modifiés pour visualiser instantanément les différences ligne par ligne.'
              : 'Paste your original and modified texts to instantly view line-by-line differences.'}
          </p>
          <div className="flex items-center gap-2 flex-wrap justify-center mb-3">
            <button
              type="button"
              onClick={() => onViewModeChange('edit')}
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              {isFr ? 'Ouvrir les éditeurs de texte' : 'Open text editors'}
            </button>
          </div>
        </div>
      ) : viewMode === 'split' ? (
        <DiffSplitView
          diffLines={diffLines}
          activeLineIndex={activeLineIndex}
          onSelectLine={onSelectLine}
          onEditClick={() => onViewModeChange('edit')}
          textA={textA}
          textB={textB}
          editorHeight={editorHeight ?? 540}
          wordWrap={actualSourceWrap && actualOutputWrap}
          sourceWordWrap={actualSourceWrap}
          outputWordWrap={actualOutputWrap}
          changeRefs={changeRefs}
          scrollContainerRef={scrollContainerRef}
          isFr={isFr}
        />
      ) : (
        <DiffUnifiedView
          diffLines={diffLines}
          activeLineIndex={activeLineIndex}
          onSelectLine={onSelectLine}
          onEditClick={() => onViewModeChange('edit')}
          editorHeight={editorHeight ?? 540}
          wordWrap={actualSourceWrap && actualOutputWrap}
          changeRefs={changeRefs}
          scrollContainerRef={scrollContainerRef}
          isFr={isFr}
        />
      )}
    </StudioWorkbenchSplit>
  );
}
