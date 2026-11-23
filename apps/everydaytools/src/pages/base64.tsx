import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { useBase64State } from '@/hooks/use-base64-state';
import { Base64TopBar, Base64Workbench } from '@/components/base64';

export default function Base64Page() {
  const { t, isFr } = useLocale();
  const title =
    t.tools['base64']?.title ??
    (isFr ? 'Encodeur & Décodeur Base64 Studio' : 'Base64 Studio Encoder & Decoder');
  const desc =
    t.tools['base64']?.description ??
    (isFr
      ? 'Atelier d’encodage et de décodage Base64 UTF-8 haute fidélité pour textes, jetons JWT, Data URIs et fichiers binaires.'
      : 'High-fidelity UTF-8 Base64 encoding and decoding workbench for text, JWT tokens, Data URIs, and binary files.');

  const state = useBase64State({ isFr });

  return (
    <ToolPageLayout
      breadcrumb={[
        'Home',
        t.nav.breadcrumb?.textCode ?? (isFr ? 'Données & Code' : 'Data & Code'),
        title,
      ]}
      title={title}
      description={desc}
      seoSlug="base64"
    >
      <div className="w-full space-y-4">
        {/* BARRE D'ACTIONS SUPÉRIEURE (Architectural Flat Strip) */}
        <Base64TopBar
          mode={state.mode}
          onModeChange={(m) => {
            state.setMode(m);
            state.setFileInfo(null);
          }}
          onSwap={state.handleSwap}
          urlSafe={state.urlSafe}
          onUrlSafeChange={state.setUrlSafe}
          stripPadding={state.stripPadding}
          onStripPaddingChange={state.setStripPadding}
          dataUriPrefix={state.dataUriPrefix}
          onDataUriPrefixChange={state.setDataUriPrefix}
          chunkSize={state.chunkSize}
          onChunkSizeChange={state.setChunkSize}
          historyLength={state.history.length}
          onUndo={state.handleUndo}
          hasContent={Boolean(state.input || state.output)}
          onClear={state.handleClear}
          output={state.output}
          onDownload={state.handleDownload}
          detectedBinary={state.detectedBinary}
          isFr={isFr}
        />

        {/* L'ATELIER DOUBLE VOLET MONOLITHIQUE */}
        <Base64Workbench
          isDragOver={state.isDragOver}
          onDragOver={(e) => {
            e.preventDefault();
            state.setIsDragOver(true);
          }}
          onDragLeave={() => state.setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            state.setIsDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) state.handleFileUpload(file);
          }}
          sourceProps={{
            mode: state.mode,
            input: state.input,
            inputBytes: state.inputBytes,
            wordWrap: state.wordWrap,
            onInputChange: state.handleInputChange,
            fileInfo: state.fileInfo,
            onRemoveFile: () => {
              state.setFileInfo(null);
              state.handleClear();
            },
            fileInputRef: state.fileInputRef,
            onFileUpload: state.handleFileUpload,
            error: state.error,
            isFr,
          }}
          resultProps={{
            mode: state.mode,
            output: state.output,
            outputBytes: state.outputBytes,
            wordWrap: state.wordWrap,
            onWordWrapToggle: state.setWordWrap,
            outputTab: state.outputTab,
            onOutputTabChange: state.setOutputTab,
            detectedBinary: state.detectedBinary,
            isFr,
          }}
          isFr={isFr}
        />
      </div>
    </ToolPageLayout>
  );
}
