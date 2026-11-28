import React from 'react';
import { Download } from 'lucide-react';
import { CopyButton } from '@/components/ui/copy-button';
import { trackToolUsed } from '@/lib/analytics';
import type { ViewTab, IndentSize } from '@/lib/json-repair-logic';
import { JsonViewModeSelector } from './JsonViewModeSelector';
import { JsonTransformActions } from './JsonTransformActions';

export interface JsonFormatterToolbarProps {
  viewTab: ViewTab;
  onViewTabChange: (tab: ViewTab) => void;
  yamlMode: boolean;
  onToggleYamlMode: () => void;
  isParseOk: boolean;
  hasData: boolean;
  isArrayRoot: boolean;
  arrayLength: number;
  isMinified: boolean;
  isSorted: boolean;
  indentSize: IndentSize;
  onFormat: (indent?: IndentSize) => void;
  onMinify: () => void;
  onSortKeys: () => void;
  canClear?: boolean;
  onClear?: () => void;
  outputCode: string;
  onDownload: () => void;
  isFr: boolean;
}

export function JsonFormatterToolbar({
  viewTab,
  onViewTabChange,
  yamlMode,
  onToggleYamlMode,
  isParseOk,
  hasData,
  isArrayRoot,
  arrayLength,
  isMinified,
  isSorted,
  indentSize,
  onFormat,
  onMinify,
  onSortKeys,
  outputCode,
  onDownload,
  isFr,
}: JsonFormatterToolbarProps) {
  const isActionDisabled = !isParseOk || !hasData;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200/80 dark:border-white/10">
      <div className="flex items-center gap-2.5 flex-wrap">
        <JsonViewModeSelector
          viewTab={viewTab}
          onViewTabChange={onViewTabChange}
          yamlMode={yamlMode}
          onToggleYamlMode={onToggleYamlMode}
          isActionDisabled={isActionDisabled}
          isArrayRoot={isArrayRoot}
          arrayLength={arrayLength}
          isFr={isFr}
        />

        <div className="hidden sm:block h-4 w-px bg-zinc-200 dark:border-white/10 shrink-0" />

        <JsonTransformActions
          isMinified={isMinified}
          isSorted={isSorted}
          yamlMode={yamlMode}
          indentSize={indentSize}
          isActionDisabled={isActionDisabled}
          onFormat={onFormat}
          onMinify={onMinify}
          onSortKeys={onSortKeys}
          isFr={isFr}
        />
      </div>

      {/* Groupe Droite : Dock Unifié d'Actions de Sortie (Bords arrondis uniquement aux extrémités) */}
      <div
        data-testid="json-output-action-dock"
        className="flex sm:inline-flex items-stretch w-full sm:w-auto h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 overflow-hidden shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 sm:ml-auto shrink-0"
      >
        <CopyButton
          text={outputCode}
          label={isFr ? 'Copier' : 'Copy'}
          copiedLabel={isFr ? 'Copié !' : 'Copied!'}
          variant="custom"
          size="sm"
          disabled={!outputCode}
          className="flex-1 sm:flex-initial h-full px-2.5 text-xs font-sans font-medium rounded-none bg-white dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-[color,background-color] duration-150 active:scale-[0.98]"
          onCopy={() => trackToolUsed('json-formatter', 'copy')}
        />

        <button
          onClick={onDownload}
          disabled={!outputCode}
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-full px-3 text-xs font-semibold rounded-none bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-[background-color] duration-150 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isFr ? 'Télécharger' : 'Download'}</span>
        </button>
      </div>
    </div>
  );
}
