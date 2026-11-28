import React from 'react';
import { Clock, Volume2 } from 'lucide-react';
import type { DetailedTextStats } from '@/lib/word-counter-logic';
import { formatDuration } from '@/lib/word-counter-export-logic';

interface WordCounterMetricRibbonProps {
  stats: DetailedTextStats;
  isFr: boolean;
}

export const WordCounterMetricRibbon: React.FC<WordCounterMetricRibbonProps> = ({
  stats,
  isFr,
}) => {
  return (
    <div className="px-4 sm:px-6 py-3 border-b border-zinc-200/80 dark:border-white/10 bg-zinc-50/40 dark:bg-zinc-900/20">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 lg:gap-6">
        {/* Grille des 5 métriques numériques : 5 colonnes nettes sans saccades */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-4 lg:gap-6 text-left">
          {/* Métrique 1 : Mots */}
          <div className="flex flex-col min-w-0">
            <span className="font-mono text-sm sm:text-base lg:text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 truncate">
              {stats.words.toLocaleString()}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
              {isFr ? 'Mots' : 'Words'}
            </span>
          </div>

          {/* Métrique 2 : Caractères (abréviation) */}
          <div className="flex flex-col min-w-0">
            <span className="font-mono text-sm sm:text-base lg:text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 truncate">
              {stats.characters.toLocaleString()}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
              {isFr ? 'Caract.' : 'Chars'}
            </span>
          </div>

          {/* Métrique 3 : Sans espaces */}
          <div className="flex flex-col min-w-0">
            <span className="font-mono text-sm sm:text-base lg:text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 truncate">
              {stats.charactersNoSpaces.toLocaleString()}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
              {isFr ? 'Sans esp.' : 'No spaces'}
            </span>
          </div>

          {/* Métrique 4 : Phrases */}
          <div className="flex flex-col min-w-0">
            <span className="font-mono text-sm sm:text-base lg:text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 truncate">
              {stats.sentences.toLocaleString()}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
              {isFr ? 'Phrases' : 'Sentences'}
            </span>
          </div>

          {/* Métrique 5 : Paragraphes */}
          <div className="flex flex-col min-w-0">
            <span className="font-mono text-sm sm:text-base lg:text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 truncate">
              {stats.paragraphs.toLocaleString()}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
              <span className="sm:hidden">{isFr ? 'Paragr.' : 'Paras'}</span>
              <span className="hidden sm:inline">{isFr ? 'Paragraphes' : 'Paragraphs'}</span>
            </span>
          </div>
        </div>

        {/* Séparateur vertical fin sur écrans larges */}
        <div className="hidden lg:block w-px h-8 bg-zinc-200 dark:bg-white/10 shrink-0" />

        {/* Métriques temporelles : ligne équilibrée sur mobile, intégrée sur desktop */}
        <div className="flex items-center justify-between sm:justify-start gap-4 sm:gap-6 pt-2 lg:pt-0 border-t border-zinc-200/60 dark:border-white/5 lg:border-t-0">
          {/* Métrique 6 : Temps de lecture (~220 mpm) */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400 shrink-0" />
            <div className="flex flex-col">
              <span className="font-mono text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {formatDuration(stats.readingTimeSec)}
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
                {isFr ? 'Lecture (~220 mpm)' : 'Reading (~220 wpm)'}
              </span>
            </div>
          </div>

          {/* Métrique 7 : Temps de parole (~130 mpm) */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400 shrink-0" />
            <div className="flex flex-col">
              <span className="font-mono text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {formatDuration(stats.speakingTimeSec)}
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
                {isFr ? 'Parole (~130 mpm)' : 'Speaking (~130 wpm)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
