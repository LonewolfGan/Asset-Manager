import React from 'react';
import { Minimize2, Braces, MessageSquareOff, Download } from 'lucide-react';
import { toast } from 'sonner';
import { CopyButton } from '@/components/ui/copy-button';
import { useLocale } from '@/hooks/use-locale';
import { trackToolUsed } from '@/lib/analytics';
import type {
  Mode,
  Language,
  IndentSize,
  QuotesStyle,
} from '@/lib/js-formatter-logic';

export interface JsFormatterToolbarProps {
  mode: Mode;
  setMode: (mode: Mode) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  indent: IndentSize;
  setIndent: (indent: IndentSize) => void;
  semicolons: boolean;
  setSemicolons: (semis: boolean) => void;
  quotes: QuotesStyle;
  setQuotes: (quotes: QuotesStyle) => void;
  stripComments: boolean;
  setStripComments: (strip: boolean) => void;
  hasContent: boolean;
  output: string;
  isFr?: boolean;
  onDownload: () => void;
}

export function JsFormatterToolbar({
  mode,
  setMode,
  language,
  setLanguage,
  indent,
  setIndent,
  semicolons,
  setSemicolons,
  quotes,
  setQuotes,
  stripComments,
  setStripComments,
  hasContent: _hasContent,
  output,
  isFr: propIsFr,
  onDownload,
}: JsFormatterToolbarProps) {
  const { isFr: contextIsFr } = useLocale();
  const isFr = propIsFr ?? contextIsFr;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-white/10">
      {/* Groupe 1 : Actions de Transformation (Language, Format | 2 4 Tab, Minify, Semicolons, Quotes, Strip Comments) */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Sélecteur de langage JS / TS */}
        <div className="inline-flex items-center h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => setLanguage('javascript')}
            className={`px-2.5 h-6 text-xs font-mono font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
              language === 'javascript'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            JS
          </button>
          <button
            type="button"
            onClick={() => setLanguage('typescript')}
            className={`px-2.5 h-6 text-xs font-mono font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
              language === 'typescript'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            TS
          </button>
        </div>

        {/* Capsule Formater fusionnée avec sélection d'indentation */}
        <div className="inline-flex items-center h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => setMode('format')}
            className={`px-2.5 h-6 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
              mode === 'format'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {isFr ? 'Formater' : 'Format'}
          </button>
          <div className="flex items-center gap-0.5 px-1 border-l border-zinc-200 dark:border-zinc-800 ml-1">
            {([2, 4, 'tab'] as IndentSize[]).map((val) => (
              <button
                key={String(val)}
                type="button"
                onClick={() => {
                  setMode('format');
                  setIndent(val);
                }}
                className={`px-1.5 h-6 text-[11px] font-mono rounded transition-[color,background-color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                  indent === val && mode === 'format'
                    ? 'bg-[var(--accent)] text-white font-bold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {val === 'tab' ? 'Tab' : val}
              </button>
            ))}
          </div>
        </div>

        {/* Minifier (Toggle d'état) */}
        <button
          type="button"
          onClick={() => setMode('minify')}
          aria-pressed={mode === 'minify'}
          className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
            mode === 'minify'
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
              : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>{isFr ? 'Minifier' : 'Minify'}</span>
        </button>

        {/* Options de formatage spécifiques */}
        {mode === 'format' && (
          <>
            {/* Points-virgules */}
            <button
              type="button"
              aria-pressed={semicolons}
              onClick={() => {
                const next = !semicolons;
                setSemicolons(next);
                toast.info(
                  next
                    ? isFr ? 'Points-virgules activés (;)' : 'Semicolons enabled (;)'
                    : isFr ? 'Points-virgules désactivés (style ASI)' : 'Semicolons disabled (ASI style)'
                );
              }}
              className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
                semicolons
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
                  : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Braces className="w-3.5 h-3.5" />
              <span>{isFr ? 'Points-virgules' : 'Semicolons'}</span>
            </button>

            {/* Guillemets (Capsule sobre sans label textuel redondant) */}
            <div className="inline-flex items-center h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
              {(['preserve', 'single', 'double'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setQuotes(q);
                    toast.info(
                      q === 'preserve'
                        ? isFr ? "Guillemets d'origine conservés" : 'Original quotes preserved'
                        : q === 'single'
                          ? isFr ? "Guillemets simples imposés ('')" : "Single quotes enforced ('')"
                          : isFr ? 'Guillemets doubles imposés ("")' : 'Double quotes enforced ("")'
                    );
                  }}
                  className={`px-2 h-6 text-xs font-mono rounded transition-[color,background-color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                    quotes === q
                      ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {q === 'preserve' ? 'Auto' : q === 'single' ? "' '" : '" "'}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Nettoyer commentaires (Toggle d'état) */}
        <button
          type="button"
          aria-pressed={stripComments}
          onClick={() => {
            const next = !stripComments;
            setStripComments(next);
            toast.info(
              next
                ? isFr ? 'Suppression des commentaires activée' : 'Comments removal enabled'
                : isFr ? 'Conservation des commentaires activée' : 'Comments preservation enabled'
            );
          }}
          className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
            stripComments
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
              : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <MessageSquareOff className="w-3.5 h-3.5" />
          <span>{isFr ? 'Nettoyer commentaires' : 'Strip comments'}</span>
        </button>
      </div>

      {/* Groupe 2 : Actions de Sortie (Dock Unifié Droit - Exact JsonFormatterToolbar / HtmlFormatterTopBar / CssFormatterToolbar) */}
      <div
        data-testid="js-output-action-dock"
        className="flex sm:inline-flex items-stretch w-full sm:w-auto h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 overflow-hidden shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 sm:ml-auto shrink-0"
      >
        <CopyButton
          text={output}
          label={isFr ? 'Copier' : 'Copy'}
          copiedLabel={isFr ? 'Copié !' : 'Copied!'}
          variant="custom"
          size="sm"
          disabled={!output}
          className="flex-1 sm:flex-initial h-full px-2.5 text-xs font-sans font-medium rounded-none bg-white dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-[color,background-color] duration-150 active:scale-[0.98]"
          onCopy={() => trackToolUsed('js-formatter', 'copy')}
        />

        <button
          type="button"
          onClick={onDownload}
          disabled={!output}
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-full px-3 text-xs font-semibold rounded-none bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isFr ? 'Télécharger' : 'Download'}</span>
        </button>
      </div>
    </div>
  );
}
