import React, { useState, RefObject } from 'react';
import { FileText, Eye, Code2, Code } from 'lucide-react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { CopyButton } from '@/components/ui/copy-button';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { trackToolUsed } from '@/lib/analytics';
import type { ViewLayout, RightPaneView } from '@/hooks/use-markdown-preview-workflow';
import { MarkdownFormattingBar } from './MarkdownFormattingBar';

export interface MarkdownWorkbenchProps {
  viewLayout: ViewLayout;
  rightPaneView: RightPaneView;
  onRightPaneViewChange: (view: RightPaneView) => void;
  markdown: string;
  onMarkdownChange: (val: string) => void;
  editorRef?: RefObject<HTMLTextAreaElement | null>;
  previewRef?: RefObject<HTMLDivElement | null>;
  onEditorScroll?: () => void;
  onPreviewScroll?: (e: React.UIEvent<HTMLDivElement>) => void;
  onSelect?: () => void;
  wordWrap: boolean;
  onToggleWordWrap?: (next: boolean) => void;
  hasContent: boolean;
  safeHtml: string;
  metrics: {
    chars?: number;
    lines: number;
    words: number;
    headings: number;
    readMinutes: number;
  };
  isDragOver: boolean;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  onFileUpload: (file: File) => void;
  applyFormat?: (formatType: string, extraArg?: string) => void;
  isFr: boolean;
}

export function MarkdownWorkbench({
  viewLayout,
  rightPaneView,
  onRightPaneViewChange,
  markdown,
  onMarkdownChange,
  previewRef,
  onPreviewScroll,
  wordWrap,
  onToggleWordWrap,
  hasContent,
  safeHtml,
  metrics,
  isDragOver,
  onFileUpload,
  applyFormat,
  isFr,
}: MarkdownWorkbenchProps) {
  const [outputWordWrap, setOutputWordWrap] = useState(true);

  return (
    <StudioWorkbenchSplit
      className="relative z-10 w-full rounded-2xl bg-white dark:bg-zinc-950 overflow-hidden shadow-xs"
      isDragOver={isDragOver}
      dragMessage={
        isFr
          ? 'Déposez votre fichier Markdown (.md, .txt)'
          : 'Drop your Markdown file (.md, .txt)'
      }
      onDropFile={onFileUpload}
      height={560}
      mobileLayout="tabs"
      mobileSourceLabel={isFr ? 'Éditeur' : 'Editor'}
      mobileOutputLabel={isFr ? 'Aperçu' : 'Preview'}
      desktopLayout={
        viewLayout === 'editor' ? 'source' : viewLayout === 'preview' ? 'output' : 'split'
      }
      isFr={isFr}
      sourceTitle={isFr ? 'Éditeur Markdown' : 'Markdown Editor'}
      sourceIcon={<FileText className="w-3.5 h-3.5 text-zinc-500" />}
      sourceMetrics={
        hasContent
          ? `(${metrics.lines} ${isFr ? 'lignes' : 'lines'} · ${metrics.words} ${
              isFr ? 'mots' : 'words'
            })`
          : undefined
      }
      sourceUpload={{
        onFileSelect: onFileUpload,
        accept: '.md,.markdown,.txt',
        label: isFr ? 'Importer' : 'Import',
        tooltipLabel: isFr ? 'Importer un fichier' : 'Import a file',
      }}
      sourceWrap={
        onToggleWordWrap
          ? {
              wrapped: wordWrap,
              onToggle: onToggleWordWrap,
              label: 'Wrap',
            }
          : undefined
      }
      outputTitle={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onRightPaneViewChange('preview')}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer active:scale-[0.98] ${
              rightPaneView === 'preview'
                ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isFr ? 'Aperçu' : 'Preview'}</span>
          </button>
          <button
            type="button"
            onClick={() => onRightPaneViewChange('html')}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer active:scale-[0.98] ${
              rightPaneView === 'html'
                ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{isFr ? 'Code HTML' : 'HTML Code'}</span>
          </button>
        </div>
      }
      outputMetrics={
        hasContent
          ? `${metrics.headings} ${isFr ? 'titres' : 'headings'} · ~${metrics.readMinutes} min`
          : undefined
      }
      outputWrap={
        hasContent && rightPaneView === 'html'
          ? {
              wrapped: outputWordWrap,
              onToggle: setOutputWordWrap,
              label: 'Wrap',
            }
          : undefined
      }
      outputActions={
        hasContent ? (
          rightPaneView === 'html' ? (
            <CopyButton
              text={safeHtml}
              label={isFr ? 'Copier HTML' : 'Copy HTML'}
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              variant="ghost"
              size="sm"
              onCopy={() => trackToolUsed('markdown-preview', 'copy-html')}
            />
          ) : (
            <CopyButton
              text={() => {
                if (typeof document === 'undefined') return '';
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = safeHtml;
                return tempDiv.textContent || tempDiv.innerText || '';
              }}
              label={isFr ? 'Copier texte' : 'Copy text'}
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              variant="ghost"
              size="sm"
              onCopy={() => trackToolUsed('markdown-preview', 'copy-txt')}
            />
          )
        ) : undefined
      }
      sourceContent={
        <div className="flex-1 min-h-0 flex flex-col h-full overflow-hidden">
          {applyFormat && (
            <MarkdownFormattingBar
              applyFormat={applyFormat}
              hasContent={hasContent}
              metrics={metrics}
              isFr={isFr}
            />
          )}
          <div className="flex-1 min-h-0 h-full flex flex-col overflow-hidden">
            <StudioCodeEditor
              value={markdown}
              onChange={onMarkdownChange}
              language="markdown"
              wordWrap={wordWrap}
              placeholder={
                isFr
                  ? 'Rédigez ou collez votre document Markdown ici...'
                  : 'Write or paste your Markdown document here...'
              }
            />
          </div>
        </div>
      }
      outputContent={
        rightPaneView === 'html' ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-zinc-50/20 dark:bg-zinc-900/10">
            {!hasContent ? (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 text-center text-zinc-400">
                <Code className="w-10 h-10 mb-2 stroke-[1.2] opacity-40" />
                <p className="text-xs text-zinc-500">
                  {isFr
                    ? 'Aucun contenu HTML généré pour le moment'
                    : 'No HTML content generated yet'}
                </p>
              </div>
            ) : (
              <StudioCodeEditor
                value={safeHtml}
                language="html"
                readOnly={true}
                wordWrap={outputWordWrap}
              />
            )}
          </div>
        ) : (
          <div
            ref={previewRef}
            onScroll={onPreviewScroll}
            className="flex-1 min-h-0 w-full p-6 overflow-auto bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 select-text"
          >
            {!hasContent ? (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 text-center text-zinc-400">
                <FileText className="w-10 h-10 mb-2 stroke-[1.2] opacity-40" />
                <p className="text-xs text-zinc-500">
                  {isFr
                    ? "Rédigez dans l'éditeur de gauche pour voir l'aperçu en direct"
                    : 'Write in the left editor to see the live preview'}
                </p>
              </div>
            ) : (
              <div
                className="md-preview max-w-3xl mx-auto"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />
            )}
          </div>
        )
      }
    />
  );
}
