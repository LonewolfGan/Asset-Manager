import React from 'react';
import { Search, Replace, BookOpen, Undo2 } from 'lucide-react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { ActionTooltip } from '@/components/ui/tooltip';
import { useRegexTesterWorkflow } from '@/hooks/use-regex-tester-workflow';
import { RegexSourcePane } from './RegexSourcePane';
import { RegexResultsPane } from './RegexResultsPane';

interface RegexWorkbenchProps {
  workflow: ReturnType<typeof useRegexTesterWorkflow>;
  isFr: boolean;
}

export function RegexWorkbench({ workflow, isFr }: RegexWorkbenchProps) {
  const lineCount = workflow.testString ? workflow.testString.split('\n').length : 0;
  const charCount = workflow.testString.length;
  const sourceMetrics = workflow.hasTestContent
    ? `(${lineCount} ${lineCount > 1 ? (isFr ? 'lignes' : 'lines') : (isFr ? 'ligne' : 'line')} · ${charCount} ${charCount > 1 ? (isFr ? 'caractères' : 'chars') : (isFr ? 'caractère' : 'char')})`
    : undefined;

  return (
    <StudioWorkbenchSplit
      className="relative z-10 shadow-xs"
      height={workflow.editorHeight ?? 540}
      isFr={isFr}
      mobileLayout="tabs"
      mobileSourceLabel={isFr ? 'Texte' : 'Text'}
      mobileOutputLabel={
        isFr
          ? workflow.matches.length > 0
            ? `Résultats (${workflow.matches.length})`
            : 'Résultats'
          : workflow.matches.length > 0
          ? `Results (${workflow.matches.length})`
          : 'Results'
      }
      sourceTitle={isFr ? 'Texte de test' : 'Test text'}
      sourceMetrics={sourceMetrics}
      sourceUpload={{
        onFileSelect: workflow.handleFileUpload,
        accept: '.txt,.log,.json,.csv,.md,.html',
        label: isFr ? 'Importer' : 'Import',
        tooltipLabel: isFr ? 'Importer un fichier' : 'Import a file',
      }}
      sourceWrap={{
        wrapped: workflow.sourceWordWrap,
        onToggle: (next) => workflow.setSourceWordWrap(next),
        label: isFr ? 'Retour à la ligne' : 'Word wrap',
      }}
      sourceActions={
        workflow.history.length > 0 ? (
          <ActionTooltip label={isFr ? 'Annuler la modification (Ctrl+Z)' : 'Undo edit (Ctrl+Z)'} side="bottom">
            <button
              type="button"
              onClick={workflow.handleUndo}
              className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 active:scale-[0.98] px-2 py-0.5 rounded transition-transform flex items-center gap-1 cursor-pointer"
            >
              <Undo2 className="w-3 h-3" />
              <span>{isFr ? 'Annuler' : 'Undo'}</span>
            </button>
          </ActionTooltip>
        ) : undefined
      }
      sourceContent={
        <div
          onDragOver={(e) => {
            e.preventDefault();
            workflow.setIsDragOver(true);
          }}
          onDragLeave={() => workflow.setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            workflow.setIsDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) workflow.handleFileUpload(file);
          }}
          className={`flex-1 min-h-0 relative w-full h-full overflow-hidden transition-colors ${
            workflow.isDragOver ? 'bg-zinc-100/50 dark:bg-zinc-800/50' : ''
          }`}
        >
          <RegexSourcePane
            testString={workflow.testString}
            onInputChange={workflow.handleInputChange}
            editorHeight={workflow.editorHeight}
            wordWrap={workflow.sourceWordWrap}
            onToggleWordWrap={workflow.setSourceWordWrap}
            hasTestContent={workflow.hasTestContent}
            historyLength={workflow.history.length}
            onUndo={workflow.handleUndo}
            onClear={workflow.handleClearTestString}
            onFileUpload={workflow.handleFileUpload}
            presets={workflow.presets}
            onApplyPreset={workflow.handleApplyPreset}
            hideHeader={true}
            isFr={isFr}
          />
        </div>
      }
      outputTitle={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => workflow.setResultTab('matches')}
            className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              workflow.resultTab === 'matches'
                ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>{isFr ? 'Correspondances' : 'Matches'}</span>
          </button>

          <button
            type="button"
            onClick={() => workflow.setResultTab('replace')}
            className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              workflow.resultTab === 'replace'
                ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <Replace className="w-3.5 h-3.5" />
            <span>{isFr ? 'Remplacement' : 'Replace'}</span>
          </button>

          <button
            type="button"
            onClick={() => workflow.setResultTab('cheatsheet')}
            className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              workflow.resultTab === 'cheatsheet'
                ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isFr ? 'Antisèche' : 'Cheatsheet'}</span>
          </button>
        </div>
      }
      outputWrap={undefined}
      outputContent={
        <RegexResultsPane
          resultTab={workflow.resultTab}
          onTabChange={workflow.setResultTab}
          matches={workflow.matches}
          matchDisplayMode={workflow.matchDisplayMode}
          onDisplayModeChange={workflow.setMatchDisplayMode}
          wordWrap={workflow.wordWrap}
          onToggleWordWrap={workflow.setWordWrap}
          outputWordWrap={workflow.outputWordWrap}
          onToggleOutputWordWrap={workflow.setOutputWordWrap}
          hasTestContent={workflow.hasTestContent}
          isValid={workflow.isValid}
          highlightedChunks={workflow.highlightedChunks}
          selectedMatchIndex={workflow.selectedMatchIndex}
          onSelectMatchIndex={workflow.setSelectedMatchIndex}
          replaceWith={workflow.replaceWith}
          onReplaceWithChange={workflow.setReplaceWith}
          replacedText={workflow.replacedText}
          testString={workflow.testString}
          onDownloadReplacedText={workflow.handleDownloadReplacedText}
          cheatSheet={workflow.cheatSheet}
          onInsertToken={workflow.handleInsertToken}
          editorHeight={workflow.editorHeight}
          hideHeader={true}
          isFr={isFr}
        />
      }
    />
  );
}
