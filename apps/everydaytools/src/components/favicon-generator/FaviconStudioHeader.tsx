import React from 'react';
import { ArrowLeft, Globe, Smartphone, Search, Layers, Code2 } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { formatBytes, cn } from '@/lib/utils';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import type { StageView } from '@/hooks/use-favicon-workflow';
import { FaviconActionDock } from './FaviconActionDock';

export interface FaviconStudioHeaderProps {
  file: File;
  dimensions: { width: number; height: number } | null;
  stageView: StageView;
  onStageViewChange: (view: StageView) => void;
  isProcessing: boolean;
  onFullReset: () => void;
  onGenerateZip: () => void;
  onDownloadSingle: (size: number, filename: string) => void;
  htmlSnippet: string;
  webmanifestSnippet: string;
  isFr: boolean;
  sourceFormatIcon: string;
}

const STAGE_VIEWS: Array<{
  id: StageView;
  labelFr: string;
  labelEn: string;
  shortFr: string;
  shortEn: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'browser', labelFr: 'Onglet Web', labelEn: 'Web Tab', shortFr: 'Web', shortEn: 'Web', icon: Globe },
  { id: 'mobile', labelFr: 'Écran Mobile', labelEn: 'Mobile Screen', shortFr: 'Mobile', shortEn: 'Mobile', icon: Smartphone },
  { id: 'search', labelFr: 'Google Search', labelEn: 'Google Search', shortFr: 'Google', shortEn: 'Google', icon: Search },
  { id: 'manifest', labelFr: 'Toutes les Tailles', labelEn: 'All Sizes', shortFr: 'Tailles', shortEn: 'Sizes', icon: Layers },
  { id: 'code', labelFr: "Code d'Intégration", labelEn: 'Integration Code', shortFr: 'Code', shortEn: 'Code', icon: Code2 },
];

export function FaviconStudioHeader({
  file,
  dimensions,
  stageView,
  onStageViewChange,
  isProcessing,
  onFullReset,
  onGenerateZip,
  onDownloadSingle,
  htmlSnippet,
  webmanifestSnippet,
  isFr,
  sourceFormatIcon,
}: FaviconStudioHeaderProps) {
  return (
    <div
      data-testid="favicon-studio-header"
      className="w-full flex items-center justify-between gap-3 p-3 sm:px-4 bg-white dark:bg-zinc-900/80 border-b border-zinc-200/80 dark:border-white/10 flex-wrap"
    >
      {/* 1. Gauche : Retour Dropzone & Informations sur l'image source */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2.5 min-w-0 order-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <ActionTooltip label={isFr ? "Changer d'image" : "Change image"}>
            <button
              type="button"
              onClick={onFullReset}
              className="flex items-center gap-1.5 h-8 px-2 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFr ? "Changer d'image" : "Change image"}</span>
            </button>
          </ActionTooltip>

          <div className="h-5 w-px bg-zinc-200 dark:bg-white/10 shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <img
              src={getFileFormatIcon(file, sourceFormatIcon)}
              alt="Format"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0 drop-shadow-2xs"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-[120px] sm:max-w-[180px] leading-tight">
                {file.name}
              </span>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 leading-tight">
                {dimensions ? `${dimensions.width}×${dimensions.height} · ` : ''}{formatBytes(file.size)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Centre : Sélecteur d'onglets de simulation / code */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-0.5 bg-zinc-100/90 dark:bg-zinc-800/90 p-0.5 rounded-lg border border-zinc-200/60 dark:border-white/10 shadow-2xs overflow-hidden order-2 lg:order-2">
        {STAGE_VIEWS.map((item) => {
          const Icon = item.icon;
          const isActive = stageView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onStageViewChange(item.id)}
              className={cn(
                'flex-1 sm:flex-initial px-2 sm:px-2.5 py-1 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer active:scale-[0.98] select-none',
                isActive
                  ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-50 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              )}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isFr ? item.labelFr : item.labelEn}</span>
              <span className="inline sm:hidden text-[11px]">{isFr ? item.shortFr : item.shortEn}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Droite : Action Dock unifié */}
      <div className="w-full lg:w-auto order-3 lg:order-3">
        <FaviconActionDock
          hasFile={Boolean(file)}
          isProcessing={isProcessing}
          isFr={isFr}
          htmlSnippet={htmlSnippet}
          webmanifestSnippet={webmanifestSnippet}
          onGenerateZip={onGenerateZip}
          onDownloadSingle={onDownloadSingle}
        />
      </div>
    </div>
  );
}
