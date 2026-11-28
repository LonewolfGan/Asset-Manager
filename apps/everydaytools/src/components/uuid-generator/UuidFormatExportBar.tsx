import React, { useState, useCallback } from 'react';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  ChevronDown,
  Copy,
  Check,
} from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import type { EnclosureType } from '@/lib/uuid-export-logic';

interface UuidFormatExportBarProps {
  hyphens: boolean;
  uppercase: boolean;
  enclosure: EnclosureType;
  uuids: string[];
  isFr: boolean;
  onHyphensChange: (hyphens: boolean) => void;
  onUppercaseChange: (uppercase: boolean) => void;
  onEnclosureChange: (enclosure: EnclosureType) => void;
  onDownloadTxt: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
}

export const UuidFormatExportBar: React.FC<UuidFormatExportBarProps> = ({
  hyphens,
  uppercase,
  enclosure,
  uuids,
  isFr,
  onHyphensChange,
  onUppercaseChange,
  onEnclosureChange,
  onDownloadTxt,
  onExportJson,
  onExportCsv,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyAll = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(uuids.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }, [uuids]);

  return (
    <div className="px-4 sm:px-6 py-2.5 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/60 dark:bg-zinc-900/30 flex flex-wrap items-center justify-between gap-3">
      {/* Options d'encodage et de formatage */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {/* Bascule Tirets */}
        <div className="h-9 flex items-center p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => onHyphensChange(true)}
            className={`h-full px-2.5 rounded transition-colors cursor-pointer text-[11px] flex items-center justify-center ${
              hyphens
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-medium shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            8-4-4-4-12
          </button>
          <button
            type="button"
            onClick={() => onHyphensChange(false)}
            className={`h-full px-2.5 rounded transition-colors cursor-pointer text-[11px] flex items-center justify-center ${
              !hyphens
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-medium shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {isFr ? 'Brut (32 hex)' : 'Raw (32 hex)'}
          </button>
        </div>

        {/* Bascule Casse */}
        <div className="h-9 flex items-center p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => onUppercaseChange(false)}
            className={`h-full px-2.5 rounded transition-colors cursor-pointer text-[11px] flex items-center justify-center ${
              !uppercase
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-medium shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            abc
          </button>
          <button
            type="button"
            onClick={() => onUppercaseChange(true)}
            className={`h-full px-2.5 rounded transition-colors cursor-pointer text-[11px] flex items-center justify-center ${
              uppercase
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-medium shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            ABC
          </button>
        </div>

        {/* Enveloppe */}
        <div className="h-9 flex items-center p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => onEnclosureChange('none')}
            className={`h-full px-2.5 rounded transition-colors cursor-pointer text-[11px] flex items-center justify-center ${
              enclosure === 'none'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-medium shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            Standard
          </button>
          <ActionTooltip label={isFr ? 'Format GUID {...}' : 'GUID format {...}'} side="top">
            <button
              type="button"
              onClick={() => onEnclosureChange('braces')}
              className={`h-full px-2.5 rounded transition-colors cursor-pointer text-[11px] flex items-center justify-center ${
                enclosure === 'braces'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-medium shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {'{ }'}
            </button>
          </ActionTooltip>
          <ActionTooltip label={isFr ? 'Format chaîne "..."' : 'String format "..."'} side="top">
            <button
              type="button"
              onClick={() => onEnclosureChange('quotes')}
              className={`h-full px-2.5 rounded transition-colors cursor-pointer text-[11px] flex items-center justify-center ${
                enclosure === 'quotes'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-medium shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              &quot; &quot;
            </button>
          </ActionTooltip>
        </div>
      </div>

      {/* Dock d'actions unifié standardisé [ Copier tout | Télécharger ] */}
      <div className="h-9 flex w-full sm:w-auto items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 overflow-hidden">
        <button
          type="button"
          onClick={handleCopyAll}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors duration-150 active:scale-[0.98] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                {isFr ? 'Copié' : 'Copied'}
              </span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-zinc-500" />
              <span>{isFr ? 'Copier tout' : 'Copy all'}</span>
            </>
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-colors duration-150 active:scale-[0.98] shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isFr ? 'Télécharger' : 'Download'}</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={onDownloadTxt} className="cursor-pointer">
              <FileText className="w-3.5 h-3.5 mr-2 text-zinc-500" />
              <span>{isFr ? 'Fichier texte (.txt)' : 'Text file (.txt)'}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportJson} className="cursor-pointer">
              <FileJson className="w-3.5 h-3.5 mr-2 text-zinc-500" />
              <span>{isFr ? 'Tableau JSON (.json)' : 'JSON array (.json)'}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportCsv} className="cursor-pointer">
              <FileSpreadsheet className="w-3.5 h-3.5 mr-2 text-zinc-500" />
              <span>{isFr ? 'Tableur CSV (.csv)' : 'CSV spreadsheet (.csv)'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
