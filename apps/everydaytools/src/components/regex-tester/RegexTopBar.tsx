import React, { RefObject } from 'react';
import { toast } from 'sonner';
import {
  ChevronDown,
  AlertCircle,
  Settings2,
  SlidersHorizontal,
  Copy,
  Hash,
  Search,
  Replace,
} from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { trackToolUsed } from '@/lib/analytics';
import type { RegexPreset, MatchResult } from '@/lib/regex-tester-logic';

interface RegexTopBarProps {
  pattern: string;
  onPatternChange: (val: string) => void;
  patternInputRef: RefObject<HTMLInputElement | null>;
  flags: string;
  onToggleFlag: (flag: string) => void;
  activeFlagsCount: number;
  flagOptions: { flag: string; name: string; desc: string }[];
  presets: RegexPreset[];
  showPresetsMenu: boolean;
  onShowPresetsMenuChange: (open: boolean) => void;
  onApplyPreset: (preset: RegexPreset) => void;
  matches?: MatchResult[];
  replacedText?: string;
  testString?: string;
  isValid: boolean;
  errorMsg: string;
  isFr: boolean;
}

export function RegexTopBar({
  pattern,
  onPatternChange,
  patternInputRef,
  flags,
  onToggleFlag,
  activeFlagsCount,
  flagOptions,
  presets,
  showPresetsMenu,
  onShowPresetsMenuChange,
  onApplyPreset,
  matches = [],
  replacedText = '',
  isValid,
  errorMsg,
  isFr,
}: RegexTopBarProps) {
  const hasMatches = matches.length > 0;
  const hasReplaced = Boolean(replacedText.trim());
  const matchesText = matches.map((m) => m.value).join('\n');

  const handleCopy = (text: string, toastMessage: string, analyticsTag: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).catch(() => {});
    toast.success(toastMessage);
    trackToolUsed('regex-tester', analyticsTag);
  };

  return (
    <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-200 dark:border-white/10">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        {/* Champ Expression Régulière clair et fluide */}
        <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
          <label htmlFor="regex-input" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">
            {isFr ? 'Expression régulière :' : 'Regular expression:'}
          </label>

          <div className="flex-1 min-w-0 flex items-center h-8.5 sm:h-9 px-3 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-zinc-900/60 focus-within:border-[var(--accent)] transition-colors shadow-2xs">
            <input
              id="regex-input"
              ref={patternInputRef}
              type="text"
              value={pattern}
              onChange={(e) => onPatternChange(e.target.value)}
              placeholder={isFr ? 'Tapez votre motif regex (ex: [a-z0-9._%+-]+@...)' : 'Enter regex pattern (e.g. [a-z0-9._%+-]+@...)'}
              spellCheck={false}
              className="w-full bg-transparent font-mono text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none border-none"
            />
          </div>
        </div>

        {/* Dock d'actions unifié sans effet 'pill in a box' (segments continus bord à bord) */}
        <div
          data-testid="regex-topbar-dock"
          className="h-8.5 sm:h-9 inline-flex items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 self-start sm:self-auto overflow-hidden"
        >
          {/* 1. Menu Copier centralisé avec dropdown de toutes les options */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer outline-none active:bg-zinc-200/70 dark:active:bg-zinc-800"
              >
                <Copy className="w-3.5 h-3.5 text-zinc-500" />
                <span>{isFr ? 'Copier' : 'Copy'}</span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>
            </PopoverTrigger>

            <PopoverContent align="end" className="w-68 p-1.5 space-y-0.5">
              <div className="px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider select-none">
                {isFr ? 'Options de copie' : 'Copy options'}
              </div>

              {/* Copier le motif regex */}
              <button
                type="button"
                disabled={!pattern.trim()}
                onClick={() =>
                  handleCopy(
                    pattern,
                    isFr ? 'Motif regex copié' : 'Regex pattern copied',
                    'copy-regex'
                  )
                }
                className="w-full text-left p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Hash className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {isFr ? 'Motif regex' : 'Regex pattern'}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[100px] ml-2">
                  /{pattern}/
                </span>
              </button>

              {/* Copier les correspondances */}
              <button
                type="button"
                disabled={!hasMatches}
                onClick={() =>
                  handleCopy(
                    matchesText,
                    isFr
                      ? `${matches.length} correspondance(s) copiée(s)`
                      : `${matches.length} match(es) copied`,
                    'copy-matches'
                  )
                }
                className="w-full text-left p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {isFr ? 'Correspondances' : 'Matches'}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">({matches.length})</span>
              </button>

              {/* Copier le texte après remplacement */}
              <button
                type="button"
                disabled={!hasReplaced}
                onClick={() =>
                  handleCopy(
                    replacedText,
                    isFr ? 'Texte remplacé copié' : 'Replaced text copied',
                    'copy-replaced'
                  )
                }
                className="w-full text-left p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs flex items-center gap-2 cursor-pointer"
              >
                <Replace className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {isFr ? 'Texte après remplacement' : 'Replaced text'}
                </span>
              </button>
            </PopoverContent>
          </Popover>

          {/* 2. Options de recherche (Drapeaux) */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={`flex items-center gap-1.5 px-3 text-xs font-medium transition-colors cursor-pointer outline-none ${
                  activeFlagsCount > 0
                    ? 'text-zinc-950 dark:text-zinc-100 font-semibold bg-zinc-200/50 dark:bg-zinc-800'
                    : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/80 active:bg-zinc-200/70 dark:active:bg-zinc-800'
                }`}
              >
                <Settings2 className="w-3.5 h-3.5 text-zinc-500" />
                <span>
                  {isFr
                    ? `Options (${flags ? `/${flags}` : 'aucune'})`
                    : `Flags (${flags ? `/${flags}` : 'none'})`}
                </span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>
            </PopoverTrigger>

            <PopoverContent align="center" className="w-72 p-2 space-y-1">
              <div className="px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider select-none">
                {isFr ? 'Options de recherche (Drapeaux)' : 'Regex flags / options'}
              </div>
              {flagOptions.map(({ flag, name, desc: flagDesc }) => {
                const isChecked = flags.includes(flag);
                return (
                  <label
                    key={flag}
                    className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleFlag(flag)}
                      className="mt-0.5 accent-[var(--accent)]"
                    />
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        {name}
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {flagDesc}
                      </span>
                    </div>
                  </label>
                );
              })}
            </PopoverContent>
          </Popover>

          {/* 3. Modèles de regex prédéfinis */}
          <Popover open={showPresetsMenu} onOpenChange={onShowPresetsMenuChange}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer outline-none active:bg-zinc-200/70 dark:active:bg-zinc-800"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
                <span>{isFr ? 'Modèles' : 'Presets'}</span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>
            </PopoverTrigger>

            <PopoverContent align="end" className="w-72 max-h-80 overflow-y-auto p-1 divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {presets.map((p) => (
                <button
                  key={p.name}
                  onClick={() => onApplyPreset(p)}
                  className="w-full text-left p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-xs flex flex-col gap-0.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between font-medium text-zinc-900 dark:text-zinc-100">
                    <span>{p.name}</span>
                    <span className="font-mono text-[10px] text-zinc-400">/{p.flags}</span>
                  </div>
                  <span className="text-[11px] text-zinc-500 line-clamp-1">{p.description}</span>
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {!isValid && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-mono">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{isFr ? 'Erreur :' : 'Error:'} {errorMsg}</span>
        </div>
      )}
    </div>
  );
}
