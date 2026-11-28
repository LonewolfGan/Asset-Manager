import React from 'react';
import { RefreshCw, ChevronDown, Plus, Minus } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  UNITS,
  FLAVORS,
  type LoremFlavor,
  type LoremUnit,
} from '@/lib/lorem-ipsum-logic';
import type { LoremFormat } from '@/hooks/use-lorem-ipsum-state';
import { LoremActionDock } from './LoremActionDock';

const FORMATS: { id: LoremFormat; labelFr: string; labelEn: string }[] = [
  { id: 'plain', labelFr: 'Texte', labelEn: 'Plain' },
  { id: 'html', labelFr: 'HTML', labelEn: 'HTML' },
  { id: 'markdown', labelFr: 'Markdown', labelEn: 'Markdown' },
  { id: 'json', labelFr: 'JSON', labelEn: 'JSON' },
];

export interface LoremCommandBarProps {
  unit: LoremUnit;
  count: number;
  flavor: LoremFlavor;
  format: LoremFormat;
  isRefreshing: boolean;
  fullText: string;
  onUnitSelect: (unit: LoremUnit) => void;
  onCountChange: (delta: number) => void;
  onFlavorChange: (flavor: LoremFlavor) => void;
  onFormatChange: (format: LoremFormat) => void;
  onRegenerate: () => void;
  onDownload: (formatOverride?: LoremFormat) => void;
  isFr: boolean;
}

export function LoremCommandBar({
  unit,
  count,
  flavor,
  format,
  isRefreshing,
  fullText,
  onUnitSelect,
  onCountChange,
  onFlavorChange,
  onFormatChange,
  onRegenerate,
  onDownload,
  isFr,
}: LoremCommandBarProps) {
  const maxCount = UNITS.find((u) => u.id === unit)?.max ?? 20;
  return (
    <div className="p-3 sm:px-5 sm:py-3.5 border-b border-zinc-200/80 dark:border-white/10 bg-zinc-50/70 dark:bg-zinc-900/40 flex flex-col gap-2.5">
      {/* Niveau 1 : Paramètres de génération (Unité, Quantité, Thématique, Incipit) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Sélecteur d'unité */}
          <div className="h-9 flex items-center p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs shadow-2xs">
            {UNITS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onUnitSelect(u.id)}
                className={`h-full px-2.5 sm:px-3 rounded-md font-medium transition-colors duration-150 cursor-pointer active:scale-[0.98] ${
                  unit === u.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {isFr ? u.labelFr : u.labelEn}
              </button>
            ))}
          </div>

          {/* Stepper tactile compact h-9 */}
          <div className="h-9 flex items-center rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 px-1.5 shadow-2xs">
            <ActionTooltip label={isFr ? 'Diminuer' : 'Decrease'}>
              <button
                type="button"
                onClick={() => onCountChange(-1)}
                disabled={count <= 1}
                className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer active:scale-[0.95] transition-colors duration-150"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </ActionTooltip>
            <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {count}
            </span>
            <ActionTooltip label={isFr ? 'Augmenter' : 'Increase'}>
              <button
                type="button"
                onClick={() => onCountChange(1)}
                className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100 cursor-pointer active:scale-[0.95] transition-colors duration-150"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </ActionTooltip>
          </div>

          {/* Sélecteur de Lexique */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="h-9 flex items-center gap-1.5 px-3 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors duration-150 cursor-pointer select-none shadow-2xs"
              >
                <span className="text-zinc-400">{isFr ? 'Lexique :' : 'Lexicon:'}</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {isFr
                    ? FLAVORS.find((f) => f.id === flavor)?.labelFr
                    : FLAVORS.find((f) => f.id === flavor)?.labelEn}
                </span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {FLAVORS.map((f) => (
                <DropdownMenuItem
                  key={f.id}
                  onClick={() => onFlavorChange(f.id)}
                  className="flex flex-col items-start gap-0.5 cursor-pointer py-1.5"
                >
                  <span
                    className={`text-xs font-medium ${
                      flavor === f.id
                        ? 'text-[var(--accent)] font-semibold'
                        : 'text-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {isFr ? f.labelFr : f.labelEn}
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {isFr ? f.descFr : f.descEn}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Niveau 2 : Format de rendu & Actions tactiques */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-zinc-200/60 dark:border-white/5">
        {/* Format de sortie */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 font-medium select-none">
            {isFr ? 'Format :' : 'Format:'}
          </span>
          <div className="h-9 flex items-center p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs shadow-2xs">
            {FORMATS.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => onFormatChange(fmt.id)}
                className={`h-full px-2.5 rounded-md font-mono text-[11px] font-medium transition-colors duration-150 cursor-pointer active:scale-[0.98] ${
                  format === fmt.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {isFr ? fmt.labelFr : fmt.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Actions à droite : [ Régénérer | Espace ] et Dock unifié [ Copier tout | Télécharger ] */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Bouton Régénérer avec indication de raccourci */}
          <button
            type="button"
            onClick={onRegenerate}
            className={`h-9 flex items-center justify-center gap-2 px-3.5 text-xs font-medium rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors duration-150 cursor-pointer active:scale-[0.98] select-none shadow-2xs ${
              isRefreshing ? 'bg-zinc-200 dark:bg-zinc-700' : ''
            }`}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 transition-transform ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            />
            <span>{isFr ? 'Régénérer' : 'Regenerate'}</span>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-white/10 select-none">
              {isFr ? 'Espace' : 'Space'}
            </kbd>
          </button>

          {/* Dock d'actions unifié standardisé [ Copier tout | Télécharger ] */}
          <LoremActionDock
            fullText={fullText}
            onDownload={onDownload}
            isFr={isFr}
          />
        </div>
      </div>
    </div>
  );
}
