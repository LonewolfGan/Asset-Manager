import React, { useState } from 'react';
import {
  Search,
  X,
  CheckCircle2,
  ShieldAlert,
  Download,
  Copy,
  Check,
  FileJson,
  ChevronDown,
} from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useLocale } from '@/hooks/use-locale';
import type { InputMode } from '@/hooks/use-hash-generator-workflow';

interface HashIntegrityCommandBarProps {
  compareHash: string;
  compareResult: { matched: boolean; algorithm?: string };
  isUppercase: boolean;
  inputMode: InputMode;
  historyLength?: number;
  hasData: boolean;
  manifestContent: string;
  onCompareHashChange: (val: string) => void;
  onClearCompareHash: () => void;
  onToggleUppercase: (upper: boolean) => void;
  onUndo?: () => void;
  onClear: () => void;
  onCopyAll: () => void;
  onDownloadManifest: () => void;
  onExportJson: () => void;
}

export function HashIntegrityCommandBar({
  compareHash,
  compareResult,
  isUppercase,
  inputMode,
  historyLength,
  hasData,
  manifestContent,
  onCompareHashChange,
  onClearCompareHash,
  onToggleUppercase,
  onUndo,
  onClear,
  onCopyAll,
  onDownloadManifest,
  onExportJson,
}: HashIntegrityCommandBarProps) {
  const { isFr } = useLocale();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyAll();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border-t border-b border-zinc-200 dark:border-white/10 bg-zinc-50/80 dark:bg-zinc-900/60 px-4 sm:px-6 py-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      {/* Vérificateur d'intégrité (Checksum Compare) */}
      <div className="flex-1 max-w-xl flex items-center gap-2">
        <div className="relative flex-1 flex items-center">
          <Search className="w-3.5 h-3.5 absolute left-3 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={compareHash}
            onChange={(e) => onCompareHashChange(e.target.value)}
            placeholder={
              isFr
                ? "Coller un hash attendu pour vérifier l'intégrité..."
                : 'Paste expected hash to verify integrity...'
            }
            spellCheck={false}
            className="w-full h-9 pl-8 pr-8 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200/80 dark:border-white/10 text-xs font-mono outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
          />
          {compareHash && (
            <ActionTooltip label={isFr ? 'Effacer' : 'Clear'} side="top">
              <button
                type="button"
                onClick={onClearCompareHash}
                className="absolute right-2.5 p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </ActionTooltip>
          )}
        </div>

        {/* Badge d'état de concordance */}
        {compareHash.trim() && (
          <div>
            {compareResult.matched ? (
              <div className="h-9 flex items-center gap-1 px-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium whitespace-nowrap">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {isFr
                    ? `Concordance ${compareResult.algorithm}`
                    : `${compareResult.algorithm} match`}
                </span>
              </div>
            ) : (
              compareHash.trim().length >= 32 && (
                <div className="h-9 flex items-center gap-1 px-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-medium whitespace-nowrap">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isFr ? 'Aucune concordance' : 'No match'}</span>
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Barre d'actions épurée & Dock Unifié (même hauteur h-9 pour tous les éléments) */}
      <div className="flex items-stretch sm:items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
        {/* Bascule de Casse (Minuscules / Majuscules) */}
        <div className="h-9 flex items-stretch p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800 text-xs shrink-0">
          <ActionTooltip
            label={
              isFr
                ? 'Minuscules (standard Linux sha256sum)'
                : 'Lowercase (Linux sha256sum standard)'
            }
            side="bottom"
          >
            <button
              type="button"
              onClick={() => onToggleUppercase(false)}
              className={`flex items-center justify-center px-2.5 rounded-md transition-colors cursor-pointer text-xs font-medium ${
                !isUppercase
                  ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              abc
            </button>
          </ActionTooltip>

          <ActionTooltip
            label={
              isFr
                ? 'Majuscules (standard Windows CertUtil)'
                : 'Uppercase (Windows CertUtil standard)'
            }
            side="bottom"
          >
            <button
              type="button"
              onClick={() => onToggleUppercase(true)}
              className={`flex items-center justify-center px-2.5 rounded-md transition-colors cursor-pointer text-xs font-medium ${
                isUppercase
                  ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ABC
            </button>
          </ActionTooltip>
        </div>

        {/* Dock Unifié d'Actions (Copier tout | Télécharger) */}
        <div className="h-9 flex flex-1 sm:flex-initial items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 overflow-hidden">
          {/* Bouton Copier tout */}
          <button
            type="button"
            onClick={handleCopy}
            disabled={!hasData}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/5 disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-zinc-500" />
            )}
            <span>
              {copied
                ? isFr
                  ? 'Copié !'
                  : 'Copied!'
                : isFr
                ? 'Copier tout'
                : 'Copy all'}
            </span>
          </button>

          {/* Bouton Télécharger (Menu déroulant signature orange) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                disabled={!hasData}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isFr ? 'Télécharger' : 'Download'}</span>
                <ChevronDown className="w-3 h-3 opacity-80" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={onDownloadManifest} className="cursor-pointer">
                <Download className="w-3.5 h-3.5 mr-2 text-zinc-500" />
                <span>
                  {isFr ? 'Télécharger checksums.txt' : 'Download checksums.txt'}
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onExportJson} className="cursor-pointer">
                <FileJson className="w-3.5 h-3.5 mr-2 text-zinc-500" />
                <span>{isFr ? 'Télécharger au format JSON' : 'Download as JSON'}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
