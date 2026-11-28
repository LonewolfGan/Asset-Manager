import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import type { StudioWorkbenchSplitProps } from './types';
import { PaneUploadTrigger } from '../controls/PaneUploadTrigger';
import { PaneActiveFileBadge } from '../controls/PaneActiveFileBadge';
import { StudioMobileTabs } from './StudioMobileTabs';
import { StudioWrapButton } from './StudioWrapButton';
import { StudioOutputActions } from './StudioOutputActions';

export const StudioWorkbenchSplit: React.FC<StudioWorkbenchSplitProps> = ({
  sourceTitle = 'Source',
  sourceIcon,
  sourceMetrics,
  outputTitle = 'Sortie',
  outputIcon,
  outputMetrics,
  sourceMobileLabel,
  outputMobileLabel,
  mobileSourceLabel,
  mobileOutputLabel,
  sourceUpload,
  sourceActiveFile,
  sourceWrap,
  outputWrap,
  outputCopy,
  outputDownload,
  sourceActions,
  outputActions,
  sourceContent,
  outputContent,
  children,
  isDragOver = false,
  dragMessage,
  onDropFile,
  onDragOver,
  onDragLeave,
  isProcessing = false,
  processingMessage,
  height = 540,
  mobileLayout = 'tabs',
  desktopLayout = 'split',
  footerSlot,
  className = '',
  isFr = true,
}) => {
  const [activeMobileTab, setActiveMobileTab] = useState<'source' | 'output'>('source');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!outputCopy?.text) return;
    try {
      await navigator.clipboard.writeText(outputCopy.text);
      setCopied(true);
      outputCopy.onCopy?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Ignore clipboard write failure */
    }
  };

  const defaultDragText = isFr ? 'Déposez votre document pour le charger' : 'Drop your document to load';
  const defaultProcessingText = isFr ? 'Traitement en cours...' : 'Processing...';

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    onDragOver?.(e);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    onDragLeave?.(e);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    onDragLeave?.(e);
    const file = e.dataTransfer.files?.[0];
    if (file && onDropFile) {
      onDropFile(file);
    }
  };

  return (
    <div
      data-testid="studio-workbench-split"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative w-full rounded-2xl border bg-white dark:bg-zinc-950 overflow-hidden shadow-xs transition-colors duration-200 ${
        isDragOver
          ? 'border-zinc-500 ring-2 ring-zinc-400/30'
          : 'border-zinc-200/80 dark:border-white/10'
      } ${className}`}
    >
      {/* Overlay de glisser-déposer universel monochrome */}
      {isDragOver && (
        <div
          data-testid="studio-drag-overlay"
          className="absolute inset-0 z-50 flex items-center justify-center bg-zinc-900/60 dark:bg-zinc-950/70 backdrop-blur-xs transition-opacity duration-150"
        >
          <div
            data-testid="code-drag-overlay"
            className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-sm font-medium text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5 shadow-xl"
          >
            <Upload className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0" />
            <span>{dragMessage || defaultDragText}</span>
          </div>
        </div>
      )}

      {/* Overlay de traitement */}
      {isProcessing && (
        <div
          data-testid="studio-processing-overlay"
          className="absolute inset-0 z-40 flex items-center justify-center bg-white/75 dark:bg-zinc-950/75 backdrop-blur-xs transition-opacity duration-150"
        >
          <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-sm font-medium text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5 shadow-xl">
            <Loader2 className="w-4 h-4 animate-spin text-zinc-900 dark:text-zinc-100 shrink-0" />
            <span>{processingMessage || defaultProcessingText}</span>
          </div>
        </div>
      )}

      {/* Barre d'onglets mobile */}
      {mobileLayout === 'tabs' && (
        <StudioMobileTabs
          activeTab={activeMobileTab}
          onTabChange={setActiveMobileTab}
          sourceLabel={mobileSourceLabel || sourceMobileLabel || (isFr ? 'Source' : 'Source')}
          outputLabel={mobileOutputLabel || outputMobileLabel || (isFr ? 'Sortie' : 'Output')}
          isFr={isFr}
        />
      )}

      {/* Conteneur principal split 2 colonnes */}
      {children ? (
        <div style={{ height: `${height}px` }}>
          {children}
        </div>
      ) : (
        <div
          className={`w-full h-full min-h-0 max-h-full overflow-hidden grid divide-y lg:divide-y-0 ${
            desktopLayout === 'source' || desktopLayout === 'output'
              ? 'grid-cols-1'
              : 'grid-cols-1 lg:grid-cols-2 lg:divide-x'
          } divide-zinc-200/80 dark:divide-white/10`}
          style={{ height: `${height}px` }}
        >
          {/* Volet Source / Entrée (Gauche) */}
          <div
            className={`flex flex-col min-w-0 h-full min-h-0 max-h-full overflow-hidden ${
              desktopLayout === 'output'
                ? 'hidden'
                : desktopLayout === 'source'
                ? 'flex'
                : mobileLayout === 'tabs' && activeMobileTab !== 'source'
                ? 'hidden lg:flex'
                : 'flex'
            }`}
          >
            <div
              data-testid="studio-source-header"
              className="h-10 px-4 flex items-center justify-between border-b border-zinc-200/80 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/30 shrink-0"
            >
              <div className="flex items-center gap-2 min-w-0 pr-2">
                {sourceIcon}
                {typeof sourceTitle === 'string' ? (
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 tracking-tight min-w-0 truncate">
                    {sourceTitle}
                  </span>
                ) : (
                  sourceTitle
                )}
                {sourceMetrics && (
                  <span className="hidden sm:inline text-[11px] font-mono text-zinc-400 dark:text-zinc-500 shrink-0">
                    {sourceMetrics}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {sourceUpload && (
                  <PaneUploadTrigger
                    onFileSelect={sourceUpload.onFileSelect}
                    accept={sourceUpload.accept}
                    label={sourceUpload.label}
                    tooltipLabel={sourceUpload.tooltipLabel}
                    disabled={sourceUpload.disabled}
                  />
                )}
                {sourceActiveFile && (
                  <PaneActiveFileBadge
                    fileName={sourceActiveFile.name}
                    fileSize={sourceActiveFile.size}
                    onRemove={sourceActiveFile.onRemove}
                    removeLabel={sourceActiveFile.removeLabel}
                    isFr={isFr}
                  />
                )}
                {sourceWrap && (
                  <StudioWrapButton
                    wrap={sourceWrap}
                    testId="studio-source-wrap"
                    isFr={isFr}
                  />
                )}
                {sourceActions}
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden">
              {sourceContent}
            </div>
          </div>

          {/* Volet Sortie / Résultat (Droite) */}
          <div
            className={`flex flex-col min-w-0 h-full min-h-0 max-h-full overflow-hidden ${
              desktopLayout === 'source'
                ? 'hidden'
                : desktopLayout === 'output'
                ? 'flex'
                : mobileLayout === 'tabs' && activeMobileTab !== 'output'
                ? 'hidden lg:flex'
                : 'flex'
            }`}
          >
            <div
              data-testid="studio-output-header"
              className="h-10 px-4 flex items-center justify-between border-b border-zinc-200/80 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/30 shrink-0"
            >
              <div className="flex items-center gap-2 min-w-0 pr-2">
                {outputIcon}
                {typeof outputTitle === 'string' ? (
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 tracking-tight min-w-0 truncate">
                    {outputTitle}
                  </span>
                ) : (
                  outputTitle
                )}
                {outputMetrics && (
                  <span className="hidden sm:inline text-[11px] font-mono text-zinc-400 dark:text-zinc-500 shrink-0">
                    {outputMetrics}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {outputActions}

                {outputWrap && (
                  <StudioWrapButton
                    wrap={outputWrap}
                    testId="studio-output-wrap"
                    isFr={isFr}
                  />
                )}

                <StudioOutputActions
                  outputCopy={outputCopy}
                  outputDownload={outputDownload}
                  copied={copied}
                  onCopy={handleCopy}
                  isFr={isFr}
                />
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden">
              {outputContent}
            </div>
          </div>
        </div>
      )}

      {/* Slot pied de page optionnel */}
      {footerSlot}
    </div>
  );
};
