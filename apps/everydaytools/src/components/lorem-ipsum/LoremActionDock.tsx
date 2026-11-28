import React, { useState, useCallback } from 'react';
import { Download, Copy, Check, ChevronDown, FileText, FileCode, FileJson } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import type { LoremFormat } from '@/hooks/use-lorem-ipsum-workflow';

export interface LoremActionDockProps {
  fullText: string;
  onDownload: (formatOverride?: LoremFormat) => void;
  isFr: boolean;
}

export function LoremActionDock({ fullText, onDownload, isFr }: LoremActionDockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyAll = useCallback(() => {
    if (!fullText) return;
    navigator.clipboard.writeText(fullText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [fullText]);

  return (
    <div className="h-9 flex flex-1 sm:flex-initial items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 overflow-hidden shadow-2xs">
      <button
        type="button"
        onClick={handleCopyAll}
        className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors duration-150 active:scale-[0.98] cursor-pointer select-none"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              {isFr ? 'Copié !' : 'Copied!'}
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
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-colors duration-150 active:scale-[0.98] shadow-xs cursor-pointer select-none"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isFr ? 'Télécharger' : 'Download'}</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-[11px] text-zinc-400 font-mono">
            {isFr ? 'Format d’export' : 'Export format'}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => onDownload('plain')}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-xs">
              {isFr ? 'Fichier texte (.txt)' : 'Text file (.txt)'}
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onDownload('html')}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileCode className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-xs">
              {isFr ? 'Fichier HTML (.html)' : 'HTML file (.html)'}
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onDownload('markdown')}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileCode className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-xs">
              {isFr ? 'Fichier Markdown (.md)' : 'Markdown file (.md)'}
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onDownload('json')}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileJson className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-xs">
              {isFr ? 'Fichier JSON (.json)' : 'JSON file (.json)'}
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
