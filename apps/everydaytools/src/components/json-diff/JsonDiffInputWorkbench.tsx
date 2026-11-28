import React from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { PaneUploadTrigger } from '@workspace/ui/controls';
import { Wand2 } from 'lucide-react';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';

export interface JsonDiffInputWorkbenchProps {
  inputLeft: string;
  onInputLeftChange: (val: string) => void;
  inputRight: string;
  onInputRightChange: (val: string) => void;
  errorLineLeft?: number;
  errorLineRight?: number;
  canRepairLeft?: boolean;
  canRepairRight?: boolean;
  onAutoRepairLeft?: () => void;
  onAutoRepairRight?: () => void;
  editorHeight?: number;
  onHeightChange?: (height: number) => void;
  onFileUploadA: (file: File) => void;
  onFileUploadB: (file: File) => void;
  wordWrapLeft?: boolean;
  onToggleWordWrapLeft?: (next: boolean) => void;
  wordWrapRight?: boolean;
  onToggleWordWrapRight?: (next: boolean) => void;
  isFr: boolean;
}

export function JsonDiffInputWorkbench({
  inputLeft,
  onInputLeftChange,
  inputRight,
  onInputRightChange,
  errorLineLeft,
  errorLineRight,
  canRepairLeft = false,
  canRepairRight = false,
  onAutoRepairLeft,
  onAutoRepairRight,
  onFileUploadA,
  onFileUploadB,
  wordWrapLeft = true,
  onToggleWordWrapLeft,
  wordWrapRight = true,
  onToggleWordWrapRight,
  editorHeight,
  isFr,
}: JsonDiffInputWorkbenchProps) {
  const lineCountLeft = inputLeft ? inputLeft.split('\n').length : 0;
  const lineCountRight = inputRight ? inputRight.split('\n').length : 0;

  const sourceActions =
    canRepairLeft && onAutoRepairLeft ? (
      <div className="flex items-center ml-1 shrink-0">
        <button
          type="button"
          data-testid="json-diff-repair-left-btn"
          onClick={onAutoRepairLeft}
          title={isFr ? 'Réparer le JSON original' : 'Repair original JSON'}
          aria-label={isFr ? 'Réparer le JSON original' : 'Repair original JSON'}
          className="inline-flex items-center gap-1 h-6 px-2 text-[11px] font-medium rounded-md bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/30 transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs"
        >
          <Wand2 className="w-3 h-3 text-rose-500" />
          <span>{isFr ? 'Réparer' : 'Repair'}</span>
        </button>
      </div>
    ) : undefined;

  const outputActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      {canRepairRight && onAutoRepairRight && (
        <button
          type="button"
          data-testid="json-diff-repair-right-btn"
          onClick={onAutoRepairRight}
          title={isFr ? 'Réparer le JSON modifié' : 'Repair modified JSON'}
          aria-label={isFr ? 'Réparer le JSON modifié' : 'Repair modified JSON'}
          className="inline-flex items-center gap-1 h-6 px-2 text-[11px] font-medium rounded-md bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/30 transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs"
        >
          <Wand2 className="w-3 h-3 text-rose-500" />
          <span>{isFr ? 'Réparer' : 'Repair'}</span>
        </button>
      )}
      <PaneUploadTrigger
        onFileSelect={onFileUploadB}
        accept=".json,.txt,application/json"
        label={isFr ? 'Importer' : 'Import'}
      />
    </div>
  );

  return (
    <StudioWorkbenchSplit
      className="relative z-10 shadow-xs"
      height={editorHeight ?? 540}
      mobileLayout="tabs"
      mobileSourceLabel={isFr ? 'Original' : 'Original'}
      mobileOutputLabel={isFr ? 'Modifié' : 'Modified'}
      sourceTitle={isFr ? 'Original' : 'Original'}
      sourceMetrics={
        inputLeft ? (
          <span>
            {lineCountLeft} {lineCountLeft === 1 ? (isFr ? 'ligne' : 'line') : (isFr ? 'lignes' : 'lines')}
          </span>
        ) : undefined
      }
      sourceActions={sourceActions}
      sourceWrap={
        onToggleWordWrapLeft
          ? {
              wrapped: Boolean(wordWrapLeft),
              onToggle: onToggleWordWrapLeft,
              label: 'Wrap',
            }
          : undefined
      }
      sourceUpload={{
        onFileSelect: onFileUploadA,
        accept: '.json,.txt,application/json',
        label: isFr ? 'Importer' : 'Import',
      }}
      outputTitle={isFr ? 'Modifié' : 'Modified'}
      outputMetrics={
        inputRight ? (
          <span>
            {lineCountRight} {lineCountRight === 1 ? (isFr ? 'ligne' : 'line') : (isFr ? 'lignes' : 'lines')}
          </span>
        ) : undefined
      }
      outputWrap={
        onToggleWordWrapRight
          ? {
              wrapped: Boolean(wordWrapRight),
              onToggle: onToggleWordWrapRight,
              label: 'Wrap',
            }
          : undefined
      }
      outputActions={outputActions}
      sourceContent={
        <StudioCodeEditor
          value={inputLeft}
          onChange={onInputLeftChange}
          language="json"
          wordWrap={Boolean(wordWrapLeft)}
          errorLine={errorLineLeft}
          placeholder={
            isFr
              ? 'Collez le JSON original ici ou déposez un fichier...'
              : 'Paste original JSON here or drop file...'
          }
        />
      }
      outputContent={
        <StudioCodeEditor
          value={inputRight}
          onChange={onInputRightChange}
          language="json"
          wordWrap={Boolean(wordWrapRight)}
          errorLine={errorLineRight}
          placeholder={
            isFr
              ? 'Collez le JSON modifié ici ou déposez un fichier...'
              : 'Paste modified JSON here or drop file...'
          }
        />
      }
      isFr={isFr}
    />
  );
}
