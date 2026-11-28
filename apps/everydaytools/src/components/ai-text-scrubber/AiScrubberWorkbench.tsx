import React from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui';
import { ActionTooltip } from '@/components/ui/tooltip';
import { ArrowRightLeft } from 'lucide-react';
import type { AiScrubberWorkflow } from '@/hooks/use-ai-scrubber-workflow';
import { AiScrubberCommandBar } from './AiScrubberCommandBar';
import { AiScrubberInputPane } from './AiScrubberInputPane';
import { AiScrubberOutputPane } from './AiScrubberOutputPane';

export interface AiScrubberWorkbenchProps {
  workflow: AiScrubberWorkflow;
  isFr: boolean;
  placeholder?: string;
  cleanedOutputLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
  disclaimer?: string;
}

export function AiScrubberWorkbench({
  workflow,
  isFr,
  placeholder,
  cleanedOutputLabel,
  copyLabel,
  copiedLabel,
  disclaimer,
}: AiScrubberWorkbenchProps) {
  const {
    analysis,
    outputText,
    hasResult,
    handleApplyToInput,
    handleDownload,
    handleFileSelect,
    handleRemoveFile,
    activeFile,
    isDragging,
    setIsDragging,
  } = workflow;

  const outputWordCount = hasResult
    ? outputText.split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Barre de commande supérieure épurée */}
      <AiScrubberCommandBar workflow={workflow} isFr={isFr} />

      {/* Atelier Studio Harmonisé : Double Panneau unifié (divide-x) */}
      <StudioWorkbenchSplit
        isFr={isFr}
        sourceTitle={isFr ? 'Texte source' : 'Source text'}
        sourceMetrics={
          analysis.wordCount > 0
            ? `(${analysis.wordCount} ${isFr ? 'mots' : 'words'} · ${analysis.charCount} ${isFr ? 'car.' : 'chars'})`
            : undefined
        }
        sourceUpload={{
          onFileSelect: handleFileSelect,
          accept: '.txt,.md,.markdown,.doc,.docx,.json,text/*',
          label: isFr ? 'Importer' : 'Import',
          tooltipLabel: isFr
            ? 'Importer un document (.txt, .md, .doc...)'
            : 'Import document (.txt, .md, .doc...)',
        }}
        sourceActiveFile={
          activeFile
            ? {
                name: activeFile.name,
                size: activeFile.size,
                onRemove: handleRemoveFile,
                removeLabel: isFr ? 'Retirer le fichier' : 'Remove file',
              }
            : null
        }
        sourceWrap={{
          wrapped: workflow.wordWrap,
          onToggle: workflow.setWordWrap,
        }}
        sourceContent={
          <AiScrubberInputPane
            workflow={workflow}
            isFr={isFr}
            placeholder={placeholder}
          />
        }
        outputTitle={cleanedOutputLabel ?? (isFr ? 'Texte épuré' : 'Cleaned output')}
        outputMetrics={
          hasResult
            ? `(${outputWordCount} ${isFr ? 'mots' : 'words'})`
            : undefined
        }
        outputWrap={{
          wrapped: workflow.wordWrap,
          onToggle: workflow.setWordWrap,
        }}
        height={540}
        mobileLayout="tabs"
        sourceMobileLabel={isFr ? 'Texte source' : 'Source text'}
        outputMobileLabel={cleanedOutputLabel ?? (isFr ? 'Texte épuré' : 'Cleaned output')}
        outputActions={
          hasResult ? (
            <ActionTooltip
              label={
                isFr
                  ? 'Remplacer le texte source par ce résultat épuré'
                  : 'Replace source with this cleaned output'
              }
            >
              <button
                type="button"
                onClick={handleApplyToInput}
                className="flex items-center gap-1 h-7 px-2 text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors cursor-pointer"
              >
                <ArrowRightLeft className="w-3 h-3" />
                <span className="hidden sm:inline">
                  {isFr ? 'Remplacer source' : 'Apply'}
                </span>
              </button>
            </ActionTooltip>
          ) : null
        }
        outputCopy={
          hasResult
            ? {
                text: outputText,
                label: copyLabel ?? (isFr ? 'Copier' : 'Copy'),
              }
            : undefined
        }
        outputDownload={
          hasResult
            ? {
                onDownload: handleDownload,
                label: isFr ? 'Télécharger' : 'Download',
                extension: '.txt',
              }
            : undefined
        }
        outputContent={
          <AiScrubberOutputPane
            workflow={workflow}
            isFr={isFr}
          />
        }
        isDragOver={isDragging}
        onDragOver={() => setIsDragging(true)}
        onDragLeave={() => setIsDragging(false)}
        onDropFile={(file) => {
          setIsDragging(false);
          handleFileSelect(file);
        }}
      />

      {/* Note technique sobre au bas de l'atelier */}
      <div className="pt-2 text-center">
        <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
          {disclaimer ??
            (isFr
              ? 'Traitement 100% local dans votre navigateur. Les caractères zero-width, tirets cadratins et expressions IA sont neutralisés sans transmission de vos données.'
              : '100% client-side processing. Zero-width watermarks, em-dashes, and AI patterns are purged privately in your browser.')}
        </span>
      </div>
    </div>
  );
}
