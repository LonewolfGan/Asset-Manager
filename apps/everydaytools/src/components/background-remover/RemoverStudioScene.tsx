import React from 'react';
import { motion } from 'framer-motion';
import { Columns, Eye, Layers, Download } from 'lucide-react';
import { StudioCommandBar, StudioActionDock } from '@workspace/ui';
import { cn } from '@/lib/utils';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import {
  type QueueItem,
  type ViewMode,
  type BackdropType,
  type BackgroundRemovalMode,
  IMAGE_FORMAT,
} from '@/lib/background-remover-logic';
import { RemoverBackdropSelector } from './RemoverBackdropSelector';
import { RemoverStudioViewport } from './RemoverStudioViewport';
import { RemoverModeSelector } from './RemoverModeSelector';

interface RemoverStudioSceneProps {
  item: QueueItem;
  isInspecting: boolean;
  onBackToGallery: () => void;
  onFullReset: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  removalMode: BackgroundRemovalMode;
  onRemovalModeChange: (mode: BackgroundRemovalMode) => void;
  backdropType: BackdropType;
  onBackdropTypeChange: (type: BackdropType) => void;
  customColor: string;
  onCustomColorChange: (color: string) => void;
  customBgUrl: string | null;
  customBgInputRef: React.RefObject<HTMLInputElement | null>;
  onCustomBgChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  stageBackgroundStyle: React.CSSProperties;
  isCompositing: boolean;
  onDownload: () => void;
  onOpenMoreActions: () => void;
  onRetry: () => void;
  isFr: boolean;
}

export function RemoverStudioScene({
  item,
  isInspecting,
  onBackToGallery,
  onFullReset,
  viewMode,
  onViewModeChange,
  removalMode,
  onRemovalModeChange,
  backdropType,
  onBackdropTypeChange,
  customColor,
  onCustomColorChange,
  customBgUrl,
  customBgInputRef,
  onCustomBgChange,
  stageBackgroundStyle,
  isCompositing,
  onDownload,
  onOpenMoreActions,
  onRetry,
  isFr,
}: RemoverStudioSceneProps) {
  const downloadLabel = isFr ? 'Télécharger' : 'Download';

  const isProcessing = item.status === 'processing';

  return (
    <motion.div
      key="studio-screen"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
      className="w-full space-y-4"
    >
      <StudioCommandBar
        meta={{
          name: item.file.name,
          size: item.file.size,
          icon: getFileFormatIcon(item.file, IMAGE_FORMAT.icon),
          dimensions: item.dims ? { width: item.dims.w, height: item.dims.h } : undefined,
        }}
        onReset={isInspecting ? onBackToGallery : onFullReset}
        resetLabel={
          isInspecting
            ? isFr
              ? 'Retour galerie'
              : 'Back to gallery'
            : isFr
            ? "Changer d'image"
            : 'Change image'
        }
        centerControls={
          <div
            role="group"
            aria-label={isFr ? "Mode d'affichage" : "Display mode"}
            aria-disabled={isProcessing}
            className={cn(
              'flex items-center bg-zinc-100/80 dark:bg-zinc-800/80 rounded-lg p-0.5 border border-zinc-200/60 dark:border-white/5 transition-opacity',
              isProcessing && 'opacity-50 pointer-events-none'
            )}
          >
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onViewModeChange('split')}
              aria-pressed={viewMode === 'split'}
              className={cn(
                'flex items-center gap-1.5 h-7 px-2.5 rounded-md font-medium text-xs transition-colors',
                isProcessing ? 'cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]',
                viewMode === 'split'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-50 shadow-xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              )}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>{isFr ? 'Avant / Après' : 'Before / After'}</span>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onViewModeChange('cutout')}
              aria-pressed={viewMode === 'cutout'}
              className={cn(
                'flex items-center gap-1.5 h-7 px-2.5 rounded-md font-medium text-xs transition-colors',
                isProcessing ? 'cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]',
                viewMode === 'cutout'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-50 shadow-xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              )}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isFr ? 'Sujet détouré' : 'Cutout subject'}</span>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onViewModeChange('original')}
              aria-pressed={viewMode === 'original'}
              className={cn(
                'flex items-center gap-1.5 h-7 px-2.5 rounded-md font-medium text-xs transition-colors',
                isProcessing ? 'cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]',
                viewMode === 'original'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-50 shadow-xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              )}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isFr ? 'Original' : 'Original'}</span>
            </button>
          </div>
        }
        actionSlot={
          <StudioActionDock
            primaryLabel={downloadLabel}
            processingLabel={isFr ? 'Génération...' : 'Generating...'}
            onPrimaryClick={onDownload}
            isProcessing={isCompositing}
            disabled={isCompositing || item.status !== 'done'}
            moreActionsLabel={isFr ? "Plus d'actions" : 'More actions'}
            onMoreActionsClick={onOpenMoreActions}
          />
        }
      />

      {/* 2. Barre d'options de détourage & fond dédiée au studio */}
      <div className="w-full flex items-center justify-between py-1 px-1 flex-wrap gap-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400 font-mono">
            {isFr ? 'Mode' : 'Mode'}
          </span>
          <RemoverModeSelector
            currentMode={removalMode}
            onModeChange={onRemovalModeChange}
            disabled={isProcessing}
            isFr={isFr}
          />
        </div>

        {item.status === 'done' && viewMode !== 'original' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400 font-mono">
              {isFr ? 'Arrière-plan' : 'Background'}
            </span>
            <RemoverBackdropSelector
              backdropType={backdropType}
              onBackdropTypeChange={onBackdropTypeChange}
              customColor={customColor}
              onCustomColorChange={onCustomColorChange}
              customBgUrl={customBgUrl}
              customBgInputRef={customBgInputRef}
              onCustomBgChange={onCustomBgChange}
              isFr={isFr}
            />
          </div>
        )}
      </div>

      <RemoverStudioViewport
        item={item}
        viewMode={viewMode}
        stageBackgroundStyle={stageBackgroundStyle}
        onRetry={onRetry}
        isFr={isFr}
      />
    </motion.div>
  );
}
