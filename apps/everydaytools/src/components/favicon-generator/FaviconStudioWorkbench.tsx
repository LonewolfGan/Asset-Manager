import React from 'react';
import type { IconShape } from '@/lib/favicon-logic';
import type { StageView, FaviconWorkflowResult } from '@/hooks/use-favicon-workflow';
import { FaviconStudioHeader } from './FaviconStudioHeader';
import { FaviconAlerts } from './FaviconAlerts';
import { FaviconStudioToolbar } from './FaviconStudioToolbar';
import { FaviconBrowserPreview } from './FaviconBrowserPreview';
import { FaviconMobilePreview } from './FaviconMobilePreview';
import { FaviconSearchPreview } from './FaviconSearchPreview';
import { FaviconSizesGrid } from './FaviconSizesGrid';
import { FaviconCodePanel } from './FaviconCodePanel';

export interface FaviconStudioWorkbenchProps {
  file: File;
  dimensions: { width: number; height: number } | null;
  stageView: StageView;
  onStageViewChange: (view: StageView) => void;
  previewShape: IconShape;
  onShapeChange: (shape: IconShape) => void;
  padding: number;
  onPaddingChange: (padding: number) => void;
  bgColor: string;
  onBgColorChange: (color: string) => void;
  browserTheme: 'light' | 'dark';
  onBrowserThemeChange: (theme: 'light' | 'dark') => void;
  compositedUrl: string;
  isProcessing: boolean;
  error: string | null;
  result: FaviconWorkflowResult | null;
  isModified: boolean;
  onResetAdjustments: () => void;
  onFullReset: () => void;
  onGenerateZip: () => void;
  onDownloadSingle: (size: number, filename: string) => void;
  onDownloadCachedZip: () => void;
  activeCodeTab: 'html' | 'manifest' | 'nextjs';
  onTabChange: (tab: 'html' | 'manifest' | 'nextjs') => void;
  activeCodeSnippet: string;
  htmlSnippet: string;
  webmanifestSnippet: string;
  handleDownloadManifestFile: () => void;
  isFr: boolean;
  sourceFormatIcon: string;
}

export function FaviconStudioWorkbench({
  file,
  dimensions,
  stageView,
  onStageViewChange,
  previewShape,
  onShapeChange,
  padding,
  onPaddingChange,
  bgColor,
  onBgColorChange,
  browserTheme,
  onBrowserThemeChange,
  compositedUrl,
  isProcessing,
  error,
  result,
  isModified,
  onResetAdjustments,
  onFullReset,
  onGenerateZip,
  onDownloadSingle,
  onDownloadCachedZip,
  activeCodeTab,
  onTabChange,
  activeCodeSnippet,
  htmlSnippet,
  webmanifestSnippet,
  handleDownloadManifestFile,
  isFr,
  sourceFormatIcon,
}: FaviconStudioWorkbenchProps) {
  return (
    <div
      data-testid="favicon-studio-workbench"
      className="w-full rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/10 shadow-xs overflow-hidden flex flex-col"
    >
      {/* 1. Header unifié : Navigation, Infos Source & Action Dock */}
      <FaviconStudioHeader
        file={file}
        dimensions={dimensions}
        stageView={stageView}
        onStageViewChange={onStageViewChange}
        isProcessing={isProcessing}
        onFullReset={onFullReset}
        onGenerateZip={onGenerateZip}
        onDownloadSingle={onDownloadSingle}
        htmlSnippet={htmlSnippet}
        webmanifestSnippet={webmanifestSnippet}
        isFr={isFr}
        sourceFormatIcon={sourceFormatIcon}
      />

      {/* 2. Alertes statut / erreurs */}
      <FaviconAlerts
        error={error}
        result={result}
        onRetry={onGenerateZip}
        onDownloadCachedZip={onDownloadCachedZip}
        isFr={isFr}
      />

      {/* 3. Toolbar contextuelle intégrée (sans boîte externe) */}
      <FaviconStudioToolbar
        previewShape={previewShape}
        onShapeChange={onShapeChange}
        padding={padding}
        onPaddingChange={onPaddingChange}
        bgColor={bgColor}
        onBgColorChange={onBgColorChange}
        browserTheme={browserTheme}
        onBrowserThemeChange={onBrowserThemeChange}
        isFr={isFr}
      />

      {/* 4. Zone Stage Canvas immersive (Mockups au cœur de la Surface 1) */}
      <div className="w-full min-h-[460px] p-4 sm:p-8 flex flex-col justify-center items-center bg-zinc-50/50 dark:bg-zinc-950/30 relative">
        {stageView === 'browser' && (
          <FaviconBrowserPreview
            compositedUrl={compositedUrl}
            browserTheme={browserTheme}
            isFr={isFr}
          />
        )}
        {stageView === 'mobile' && (
          <FaviconMobilePreview compositedUrl={compositedUrl} isFr={isFr} />
        )}
        {stageView === 'search' && (
          <FaviconSearchPreview compositedUrl={compositedUrl} isFr={isFr} />
        )}
        {stageView === 'manifest' && (
          <FaviconSizesGrid
            compositedUrl={compositedUrl}
            onDownloadSingle={onDownloadSingle}
            isFr={isFr}
          />
        )}
        {stageView === 'code' && (
          <FaviconCodePanel
            activeCodeTab={activeCodeTab}
            onTabChange={onTabChange}
            activeCodeSnippet={activeCodeSnippet}
            onDownloadManifestFile={handleDownloadManifestFile}
            isFr={isFr}
          />
        )}
      </div>
    </div>
  );
}
