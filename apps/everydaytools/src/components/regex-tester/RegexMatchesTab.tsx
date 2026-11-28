import React from 'react';
import { Search, CornerDownLeft, MoveRight } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import type { MatchDisplayMode, MatchResult, TextChunk } from '@/lib/regex-tester-logic';

interface RegexMatchesTabProps {
  hasTestContent: boolean;
  matches: MatchResult[];
  isValid: boolean;
  matchDisplayMode: MatchDisplayMode;
  onDisplayModeChange?: (mode: MatchDisplayMode) => void;
  highlightedChunks: TextChunk[];
  selectedMatchIndex: number | null;
  onSelectMatchIndex: (idx: number | null) => void;
  wordWrap: boolean;
  onToggleWordWrap?: (val: boolean) => void;
  isFr: boolean;
}

export function RegexMatchesTab({
  hasTestContent,
  matches,
  isValid,
  matchDisplayMode,
  onDisplayModeChange,
  highlightedChunks,
  selectedMatchIndex,
  onSelectMatchIndex,
  wordWrap,
  onToggleWordWrap,
  isFr,
}: RegexMatchesTabProps) {
  if (!hasTestContent) {
    return (
      <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 text-center text-zinc-400">
        <Search className="w-10 h-10 mb-2 stroke-[1.2] opacity-40" />
        <p className="text-xs text-zinc-500">
          {isFr
            ? 'Collez ou déposez votre texte de test à gauche pour voir les correspondances'
            : 'Paste or drop test text on the left to see matches'}
        </p>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 text-center text-zinc-400">
        <Search className="w-10 h-10 mb-2 stroke-[1.2] opacity-40" />
        <p className="text-xs text-zinc-500">
          {isValid
            ? (isFr ? 'Aucune correspondance trouvée avec ce motif' : 'No matches found with this pattern')
            : (isFr ? 'Expression régulière invalide, veuillez corriger le motif' : 'Invalid regular expression, please fix the pattern')}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-200/60 dark:border-white/10 select-none">
        <div className="h-8 flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-0.5 rounded-lg border border-zinc-200/50 dark:border-white/5">
          <button
            type="button"
            onClick={() => onDisplayModeChange?.('highlight')}
            className={`h-full px-2.5 text-xs rounded-md font-medium transition-colors cursor-pointer flex items-center ${
              matchDisplayMode === 'highlight'
                ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {isFr ? 'Texte surligné' : 'Highlighted text'}
          </button>
          <button
            type="button"
            onClick={() => onDisplayModeChange?.('list')}
            className={`h-full px-2.5 text-xs rounded-md font-medium transition-colors cursor-pointer flex items-center ${
              matchDisplayMode === 'list'
                ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {isFr ? 'Détails des groupes' : 'Group details'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onToggleWordWrap && (
            <div data-testid="regex-matches-wrap">
              <ActionTooltip
                label={
                  isFr
                    ? (wordWrap ? 'Retour à la ligne : Activé' : 'Retour à la ligne : Désactivé')
                    : (wordWrap ? 'Word wrap: On' : 'Word wrap: Off')
                }
                side="top"
              >
                <button
                  type="button"
                  onClick={() => onToggleWordWrap(!wordWrap)}
                  aria-pressed={wordWrap}
                  className={`h-8 w-8 sm:w-auto sm:px-2.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none active:scale-[0.98] outline-none ${
                    wordWrap
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold border-zinc-300 dark:border-white/20 shadow-2xs'
                      : 'bg-zinc-50/70 dark:bg-zinc-900/60 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200/60 dark:border-white/10'
                  }`}
                >
                  {wordWrap ? (
                    <CornerDownLeft className="w-3.5 h-3.5 shrink-0 text-zinc-900 dark:text-zinc-100 stroke-[2.2]" />
                  ) : (
                    <MoveRight className="w-3.5 h-3.5 shrink-0 text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 stroke-[1.75]" />
                  )}
                  <span className="hidden sm:inline font-mono text-[11px]">
                    {wordWrap ? (isFr ? 'Wrap actif' : 'Wrap: On') : (isFr ? 'Wrap inactif' : 'Wrap: Off')}
                  </span>
                </button>
              </ActionTooltip>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {matchDisplayMode === 'highlight' ? (
          <div className={`text-zinc-800 dark:text-zinc-200 ${wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}>
            {highlightedChunks.map((chunk, idx) => {
              if (!chunk.isMatch) return <span key={idx}>{chunk.text}</span>;
              const isSelected = selectedMatchIndex === chunk.matchIndex;
              return (
                <ActionTooltip key={idx} label={isFr ? `Correspondance #${chunk.matchIndex}` : `Match #${chunk.matchIndex}`} side="top">
                  <mark
                    onClick={() => onSelectMatchIndex(chunk.matchIndex ?? null)}
                    className={`rounded-xs px-1 py-0.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--accent)] text-white font-semibold'
                        : 'bg-[var(--accent)]/15 text-zinc-950 dark:text-zinc-100 border-b border-[var(--accent)]'
                    }`}
                  >
                    {chunk.text}
                  </mark>
                </ActionTooltip>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-zinc-200/60 dark:divide-white/10">
            {matches.map((m, idx) => {
              const matchNum = idx + 1;
              const isSelected = selectedMatchIndex === matchNum;
              return (
                <div
                  key={idx}
                  onClick={() => onSelectMatchIndex(matchNum)}
                  className={`py-2 px-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-950 dark:text-zinc-100'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/60 text-zinc-800 dark:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-zinc-400">#{matchNum}</span>
                      <span className="font-bold select-all">{m.value}</span>
                    </div>
                    <span className="text-zinc-400 font-mono text-[10px]">
                      {isFr ? `Position [${m.index} à ${m.index + m.length}]` : `Position [${m.index} to ${m.index + m.length}]`}
                    </span>
                  </div>

                  {m.groups.length > 0 && (
                    <div className="mt-1 pl-4 space-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      {m.groups.map((grp) => (
                        <div key={grp.index} className="flex items-center gap-1.5">
                          <span className="text-zinc-400 select-none">└</span>
                          <span className="text-[var(--accent)] font-medium">
                            {grp.name ? `$${grp.name}` : (isFr ? `Groupe ${grp.index}` : `Group ${grp.index}`)} :
                          </span>
                          <span className="text-zinc-800 dark:text-zinc-200 select-all">"{grp.value}"</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
