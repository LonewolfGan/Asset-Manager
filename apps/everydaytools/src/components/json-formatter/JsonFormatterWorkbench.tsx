import React from 'react';
import { Wand2 } from 'lucide-react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import type { ViewTab, JsonErrorInfo } from '@/lib/json-repair-logic';
import { JsonSourcePanel } from './JsonSourcePanel';
import { JsonOutputPanel } from './JsonOutputPanel';

export interface JsonFormatterWorkbenchProps {
  rawInput: string;
  onRawInputChange: (val: string) => void;
  wordWrap: boolean;
  onToggleWordWrap: (next: boolean) => void;
  rawBytes: number;
  outBytes: number;
  compressionRatio: number;
  parseResult: {
    ok: boolean;
    data: any;
    empty: boolean;
    error: JsonErrorInfo | null;
  };
  viewTab: ViewTab;
  yamlMode: boolean;
  isMinified: boolean;
  outputCode: string;
  treeSearch: string;
  onTreeSearchChange: (val: string) => void;
  treeExpandAll: boolean;
  onToggleTreeExpandAll: () => void;
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  isFr: boolean;
  onFileUpload?: (file: File) => void;
  onAutoRepair?: () => void;
  canAutoRepair?: boolean;
}

export function JsonFormatterWorkbench({
  rawInput,
  onRawInputChange,
  wordWrap,
  onToggleWordWrap,
  rawBytes,
  outBytes,
  compressionRatio,
  parseResult,
  viewTab,
  yamlMode,
  isMinified,
  outputCode,
  treeSearch,
  onTreeSearchChange,
  treeExpandAll,
  onToggleTreeExpandAll,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  isFr,
  onFileUpload,
  onAutoRepair,
  canAutoRepair = false,
}: JsonFormatterWorkbenchProps) {
  const [outputWordWrap, setOutputWordWrap] = React.useState(false);
  const lineCount = rawInput ? rawInput.split('\n').length : 0;

  const sourceTitle = isFr ? 'Entrée JSON' : 'JSON Input';
  const sourceMetrics = rawInput ? (
    <span>
      {lineCount} {isFr ? 'lignes' : 'lines'} · {rawBytes} {isFr ? 'octets' : 'bytes'}
    </span>
  ) : undefined;

  const outputTitle =
    viewTab === 'code'
      ? yamlMode
        ? 'YAML'
        : isMinified
        ? isFr
          ? 'Minifié'
          : 'Minified'
        : isFr
        ? 'Formaté'
        : 'Formatted'
      : viewTab === 'tree'
      ? isFr
        ? 'Arborescence'
        : 'Tree View'
      : isFr
      ? 'Tableau'
      : 'Table';

  const outputMetrics =
    outputCode && viewTab === 'code' ? (
      <span>
        {outBytes} {isFr ? 'octets' : 'bytes'}
        {compressionRatio !== 0 &&
          ` · ${compressionRatio > 0 ? '-' : '+'}${Math.abs(compressionRatio)}%`}
      </span>
    ) : undefined;

  const outputActions =
    viewTab === 'tree' ? (
      <button
        type="button"
        onClick={onToggleTreeExpandAll}
        className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 px-2 py-0.5 rounded transition-colors cursor-pointer"
      >
        {treeExpandAll
          ? isFr
            ? 'Tout replier'
            : 'Collapse all'
          : isFr
            ? 'Tout déplier'
            : 'Expand all'}
      </button>
    ) : undefined;

  const sourceActions =
    !parseResult.ok && canAutoRepair && onAutoRepair ? (
      <div className="flex items-center ml-1 shrink-0">
        <button
          type="button"
          data-testid="json-quick-repair-btn"
          onClick={onAutoRepair}
          className="inline-flex items-center gap-1 h-6 px-2 text-[11px] font-medium rounded-md bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/30 transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs"
        >
          <Wand2 className="w-3 h-3 text-rose-500" />
          <span>{isFr ? 'Réparer' : 'Repair'}</span>
        </button>
      </div>
    ) : undefined;

  return (
    <StudioWorkbenchSplit
      className="w-full shadow-xs"
      height={540}
      isFr={isFr}
      isDragOver={isDragging}
      dragMessage={isFr ? 'Déposez votre fichier .json ici' : 'Drop your .json file here'}
      onDropFile={onFileUpload}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      sourceTitle={sourceTitle}
      sourceMetrics={sourceMetrics}
      sourceActions={sourceActions}
      sourceUpload={{
        onFileSelect: onFileUpload || (() => {}),
        accept: '.json,.txt,application/json',
        label: isFr ? 'Importer .json' : 'Import .json',
      }}
      sourceWrap={
        rawInput.trim()
          ? {
              wrapped: wordWrap,
              onToggle: onToggleWordWrap,
            }
          : undefined
      }
      outputTitle={outputTitle}
      outputMetrics={outputMetrics}
      outputActions={outputActions}
      outputWrap={
        viewTab === 'code' && Boolean(outputCode.trim())
          ? {
              wrapped: outputWordWrap,
              onToggle: setOutputWordWrap,
            }
          : undefined
      }
      sourceContent={
        <JsonSourcePanel
          rawInput={rawInput}
          onRawInputChange={onRawInputChange}
          wordWrap={wordWrap}
          onToggleWordWrap={onToggleWordWrap}
          rawBytes={rawBytes}
          isFr={isFr}
          hideHeader={true}
          errorLine={parseResult.error?.line}
        />
      }
      outputContent={
        <JsonOutputPanel
          viewTab={viewTab}
          yamlMode={yamlMode}
          isMinified={isMinified}
          outputCode={outputCode}
          wordWrap={outputWordWrap}
          onToggleWordWrap={setOutputWordWrap}
          outBytes={outBytes}
          compressionRatio={compressionRatio}
          parseResult={parseResult}
          treeSearch={treeSearch}
          onTreeSearchChange={onTreeSearchChange}
          treeExpandAll={treeExpandAll}
          onToggleTreeExpandAll={onToggleTreeExpandAll}
          isFr={isFr}
          hideHeader={true}
        />
      }
    />
  );
}
