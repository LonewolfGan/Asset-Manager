import React from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { trackToolUsed } from '@/lib/analytics';
import { UrlEncoderWorkflow } from '@/hooks/use-url-encoder-workflow';
import { UrlCommandBar } from './UrlCommandBar';
import { UrlInputPane } from './UrlInputPane';
import { UrlOutputPane } from './UrlOutputPane';
import { UrlQueryInspector } from './UrlQueryInspector';

interface UrlWorkbenchProps {
  isFr: boolean;
  workflow: UrlEncoderWorkflow;
  copiedLabel: string;
}

export const UrlWorkbench: React.FC<UrlWorkbenchProps> = ({
  isFr,
  workflow,
  copiedLabel,
}) => {
  const {
    input,
    output,
    error,
    mode,
    setMode,
    encodeMode,
    setEncodeMode,
    wordWrap,
    setWordWrap,
    history,
    isDragging,
    setIsDragging,
    urlInspection,
    hasInput,
    hasOutput,
    hasParams,
    inputStats,
    outputStats,
    handleUpdateInput,
    handleUndo,
    handleSwap,
    handleClear,
    handleRemoveParam,
    handleFileUpload,
    handleDownload,
    editorHeight = 460,
    setEditorHeight,
  } = workflow;

  const sourceTitle =
    mode === 'encode'
      ? isFr
        ? 'Texte / URL Source'
        : 'Source Text / URL'
      : isFr
      ? 'URL Encodée'
      : 'Encoded URL';

  const sourceMetrics = hasInput ? (
    <span>
      {inputStats.chars} {isFr ? 'car.' : 'chars'} · {inputStats.bytes}{' '}
      {isFr ? 'octets' : 'bytes'}
    </span>
  ) : undefined;

  const outputTitle =
    mode === 'encode'
      ? isFr
        ? 'Résultat Encodé'
        : 'Encoded Result'
      : isFr
      ? 'Résultat Décodé'
      : 'Decoded Result';

  const outputMetrics = hasOutput ? (
    <span>
      {outputStats.chars} {isFr ? 'car.' : 'chars'} · {outputStats.bytes}{' '}
      {isFr ? 'octets' : 'bytes'}
    </span>
  ) : undefined;

  return (
    <div className="w-full space-y-4">
      {/* Barre de commande supérieure épurée */}
      <UrlCommandBar
        isFr={isFr}
        mode={mode}
        setMode={setMode}
        encodeMode={encodeMode}
        setEncodeMode={setEncodeMode}
        wordWrap={wordWrap}
        setWordWrap={setWordWrap}
        hasOutput={hasOutput}
        output={output}
        hasInput={hasInput}
        onClear={handleClear}
        hasParams={hasParams}
        urlInspection={urlInspection}
        onDownload={handleDownload}
        copiedLabel={copiedLabel}
      />

      {/* L'atelier principal harmonisé via StudioWorkbenchSplit */}
      <StudioWorkbenchSplit
        className="relative z-10 shadow-xs"
        isDragOver={isDragging}
        dragMessage={
          isFr
            ? 'Déposez votre fichier .txt ou .url ici'
            : 'Drop your .txt or .url file here'
        }
        onDropFile={handleFileUpload}
        sourceTitle={sourceTitle}
        sourceMetrics={sourceMetrics}
        sourceUpload={{
          onFileSelect: handleFileUpload,
          accept: '.txt,.url',
          label: isFr ? 'Importer .txt' : 'Import .txt',
        }}
        sourceWrap={undefined}
        outputTitle={outputTitle}
        outputMetrics={outputMetrics}
        outputActions={undefined}
        outputWrap={undefined}
        height={540}
        mobileLayout="tabs"
        mobileSourceLabel={isFr ? 'Source' : 'Source'}
        mobileOutputLabel={isFr ? 'Résultat' : 'Result'}
        sourceContent={
          <UrlInputPane
            isFr={isFr}
            input={input}
            onUpdateInput={handleUpdateInput}
            mode={mode}
            wordWrap={wordWrap}
            error={error}
            hasInput={hasInput}
            inputStats={inputStats}
            isDragging={isDragging}
            setIsDragging={setIsDragging}
            onFileUpload={handleFileUpload}
            hideHeader={true}
          />
        }
        outputContent={
          <UrlOutputPane
            isFr={isFr}
            output={output}
            mode={mode}
            encodeMode={encodeMode}
            wordWrap={wordWrap}
            hasInput={hasInput}
            hasOutput={hasOutput}
            outputStats={outputStats}
            copiedLabel={copiedLabel}
            hideHeader={true}
          />
        }
        isFr={isFr}
      />

      {/* Inspecteur de composants d'URL & paramètres query */}
      {hasParams && (
        <UrlQueryInspector
          isFr={isFr}
          urlInspection={urlInspection}
          onRemoveParam={handleRemoveParam}
          copiedLabel={copiedLabel}
        />
      )}
    </div>
  );
};
