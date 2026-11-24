import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DocumentNextActionModal } from '@/components/conversion';
import { useWordCounterState } from '@/hooks/use-word-counter-state';
import {
  WordCounterCommandBar,
  WordCounterMetricRibbon,
  WordCounterCanvas,
  WordCounterDensityBar,
} from '@/components/word-counter';

export default function WordCounter() {
  const { t, locale } = useLocale();
  const isFr = locale === 'FR';

  const pageTitle =
    t.tools['word-counter']?.title ??
    (isFr ? 'Compteur de Mots & Caractères' : 'Word & Character Counter');
  const pageDesc =
    t.tools['word-counter']?.description ??
    (isFr
      ? 'Analysez en temps réel vos textes : décompte de mots, caractères, temps de lecture/parole et densité lexicale.'
      : 'Analyze your text in real time: word and character count, reading/speaking time, and lexical density.');

  const s = useWordCounterState(isFr);

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.textCode, pageTitle]}
      title={pageTitle}
      description={pageDesc}
      seoSlug="word-counter"
    >
      <TooltipProvider>
        <div className="w-full">
          {/* Studio Atelier Pleine Largeur */}
          <div className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 overflow-hidden shadow-xs">
            {/* 1. Barre de commande supérieure */}
            <WordCounterCommandBar
              loadedFile={s.loadedFile}
              text={s.text}
              undoStackLength={s.undoStack.length}
              redoStackLength={s.redoStack.length}
              fileInputRef={s.fileInputRef}
              isFr={isFr}
              onFileUpload={s.handleFileUpload}
              onDetachFile={s.handleDetachFile}
              onTransformCase={s.handleTransformCase}
              onUndo={s.handleUndo}
              onRedo={s.handleRedo}
              onClear={s.handleClear}
              onCopyText={s.handleCopyText}
              onDownloadTxt={s.handleDownloadTxt}
              onCopyReport={s.handleCopyReport}
              onExportJson={s.handleExportJson}
            />

            {/* 2. Ruban métrique architectural */}
            <WordCounterMetricRibbon stats={s.stats} isFr={isFr} />

            {/* 3. Canvas d'écriture & d'analyse */}
            <WordCounterCanvas
              text={s.text}
              isDraggingOver={s.isDraggingOver}
              textareaRef={s.textareaRef}
              isFr={isFr}
              copiedLabel={t.common.copied}
              onTextChange={s.handleTextChange}
              onDragOver={s.handleDragOver}
              onDragLeave={s.handleDragLeave}
              onDrop={s.handleDrop}
              onLoadSample={s.handleLoadSample}
              onQuickCopy={s.handleCopyText}
            />

            {/* 4. Registre de densité lexicale */}
            <WordCounterDensityBar
              topKeywords={s.stats.topKeywords}
              lines={s.stats.lines}
              avgWordLength={s.stats.avgWordLength}
              isFr={isFr}
            />
          </div>
        </div>

        <DocumentNextActionModal
          toolId="word-counter"
          isOpen={s.isNextActionOpen}
          onClose={() => s.setIsNextActionOpen(false)}
          resultBlob={new Blob([s.text], { type: 'text/plain;charset=utf-8' })}
          resultFilename="document.txt"
          formatType="txt"
        />
      </TooltipProvider>
    </ToolPageLayout>
  );
}
