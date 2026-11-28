import React from 'react';
import { Columns2, FileText, Maximize2, ArrowUpDown } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import type { ViewLayout } from '@/hooks/use-markdown-preview-workflow';
import { MarkdownActionDock } from './MarkdownActionDock';

export interface MarkdownToolbarLayoutProps {
  viewLayout: ViewLayout;
  onViewLayoutChange: (layout: ViewLayout) => void;
  syncScroll: boolean;
  onToggleSyncScroll: () => void;
  hasContent: boolean;
  markdown: string;
  safeHtml: string;
  onDownloadMd: () => void;
  onDownloadHtml: () => void;
  isFr: boolean;
  // Deprecated compatibility props
  canUndo?: boolean;
  onUndo?: () => void;
  canRedo?: boolean;
  onRedo?: () => void;
  onClear?: () => void;
  wordWrap?: boolean;
  onToggleWordWrap?: (next: boolean) => void;
}

export function MarkdownToolbarLayout({
  viewLayout,
  onViewLayoutChange,
  syncScroll,
  onToggleSyncScroll,
  hasContent,
  markdown,
  safeHtml,
  onDownloadMd,
  onDownloadHtml,
  isFr,
}: MarkdownToolbarLayoutProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-white/10">
      {/* Groupe 1 : Configuration de la Disposition (Partagé, Éditeur, Aperçu) & Toggles */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="hidden sm:inline-flex items-center h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
          <ActionTooltip
            label={isFr ? 'Vue partagée 50/50 (Éditeur + Aperçu)' : '50/50 Split view (Editor + Preview)'}
            side="bottom"
          >
            <button
              type="button"
              onClick={() => onViewLayoutChange('split')}
              className={`inline-flex items-center gap-1.5 px-2.5 h-7 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                viewLayout === 'split'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>{isFr ? 'Partagé' : 'Split'}</span>
            </button>
          </ActionTooltip>

          <ActionTooltip
            label={isFr ? 'Éditeur Markdown uniquement' : 'Markdown editor only'}
            side="bottom"
          >
            <button
              type="button"
              onClick={() => onViewLayoutChange('editor')}
              className={`inline-flex items-center gap-1.5 px-2.5 h-7 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                viewLayout === 'editor'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{isFr ? 'Éditeur' : 'Editor'}</span>
            </button>
          </ActionTooltip>

          <ActionTooltip
            label={isFr ? 'Aperçu du document rendu uniquement' : 'Rendered document preview only'}
            side="bottom"
          >
            <button
              type="button"
              onClick={() => onViewLayoutChange('preview')}
              className={`inline-flex items-center gap-1.5 px-2.5 h-7 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                viewLayout === 'preview'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{isFr ? 'Aperçu seul' : 'Preview only'}</span>
            </button>
          </ActionTooltip>
        </div>

        {/* Toggle Défilement Synchronisé */}
        {viewLayout === 'split' && (
          <ActionTooltip
            label={
              isFr
                ? "Synchroniser le défilement entre l'éditeur et l'aperçu"
                : 'Synchronize scrolling between editor and preview'
            }
            side="bottom"
          >
            <button
              type="button"
              aria-pressed={syncScroll}
              onClick={onToggleSyncScroll}
              className={`hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
                syncScroll
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
                  : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sync Scroll</span>
            </button>
          </ActionTooltip>
        )}
      </div>

      {/* Groupe 2 : Dock d'Action Unifié Droit (Copier v | Télécharger v) */}
      <MarkdownActionDock
        markdown={markdown}
        safeHtml={safeHtml}
        hasContent={hasContent}
        onDownloadMd={onDownloadMd}
        onDownloadHtml={onDownloadHtml}
        isFr={isFr}
      />
    </div>
  );
}
