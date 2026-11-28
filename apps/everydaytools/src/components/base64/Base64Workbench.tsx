import React from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { Eye } from 'lucide-react';
import { formatBytes } from '@/lib/base64-logic';
import { Base64SourcePane, type Base64SourcePaneProps } from './Base64SourcePane';
import { Base64ResultPane, type Base64ResultPaneProps } from './Base64ResultPane';

export interface Base64WorkbenchProps {
  isDragOver: boolean;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  sourceProps: Base64SourcePaneProps;
  resultProps: Base64ResultPaneProps;
  isFr: boolean;
  editorHeight?: number;
  onHeightChange?: (height: number) => void;
}

export function Base64Workbench({
  isDragOver,
  sourceProps,
  resultProps,
  isFr,
  editorHeight = 460,
  onHeightChange,
}: Base64WorkbenchProps) {
  const sourceTitle =
    sourceProps.mode === 'encode'
      ? isFr
        ? 'Texte source'
        : 'Source text'
      : isFr
        ? 'Chaîne Base64'
        : 'Base64 string';

  const sourceMetrics = (
    <span>
      {sourceProps.input.length} {isFr ? 'car.' : 'chars'} ·{' '}
      {formatBytes(sourceProps.inputBytes, isFr)}
    </span>
  );

  const outputTitle =
    resultProps.mode === 'encode'
      ? isFr
        ? 'Résultat Base64'
        : 'Base64 result'
      : isFr
        ? 'Texte décodé'
        : 'Decoded text';

  const outputMetrics = resultProps.output ? (
    <span>
      {resultProps.output.length} {isFr ? 'car.' : 'chars'} ·{' '}
      {formatBytes(resultProps.outputBytes, isFr)}
      {resultProps.mode === 'encode' ? ' · +33%' : ''}
    </span>
  ) : undefined;

  const outputActions = resultProps.detectedBinary?.isImage ? (
    <div className="flex items-center p-0.5 rounded border border-zinc-200 dark:border-white/10 bg-zinc-100/60 dark:bg-zinc-800/40 text-xs">
      <button
        type="button"
        onClick={() => resultProps.onOutputTabChange('text')}
        className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
          resultProps.outputTab === 'text'
            ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        Code
      </button>
      <button
        type="button"
        onClick={() => resultProps.onOutputTabChange('preview')}
        className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer ${
          resultProps.outputTab === 'preview'
            ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <Eye className="w-3 h-3" />
        <span>{isFr ? 'Aperçu' : 'Preview'}</span>
      </button>
    </div>
  ) : undefined;

  return (
    <StudioWorkbenchSplit
      className="relative w-full rounded-2xl bg-white dark:bg-zinc-950 overflow-hidden shadow-xs"
      isDragOver={isDragOver}
      dragMessage={
        isFr
          ? "Déposez votre fichier pour l'encoder instantanément en Base64"
          : 'Drop your file to instantly encode as Base64'
      }
      onDropFile={sourceProps.onFileUpload}
      sourceTitle={sourceTitle}
      sourceMetrics={sourceMetrics}
      sourceUpload={{
        onFileSelect: sourceProps.onFileUpload,
        label: isFr ? 'Importer fichier' : 'Import file',
      }}
      sourceActiveFile={
        sourceProps.fileInfo
          ? {
              name: sourceProps.fileInfo.name,
              size: sourceProps.fileInfo.size,
              onRemove: sourceProps.onRemoveFile,
              removeLabel: isFr ? 'Retirer le fichier' : 'Remove file',
            }
          : null
      }
      sourceWrap={undefined}
      outputTitle={outputTitle}
      outputMetrics={outputMetrics}
      outputActions={outputActions}
      outputWrap={undefined}
      height={540}
      mobileLayout="tabs"
      mobileSourceLabel={sourceProps.mode === 'encode' ? (isFr ? 'Source' : 'Source') : 'Base64'}
      mobileOutputLabel={resultProps.mode === 'encode' ? 'Base64' : (isFr ? 'Décodé' : 'Decoded')}
      sourceContent={<Base64SourcePane {...sourceProps} hideHeader={true} />}
      outputContent={<Base64ResultPane {...resultProps} hideHeader={true} />}
      isFr={isFr}
    />
  );
}
