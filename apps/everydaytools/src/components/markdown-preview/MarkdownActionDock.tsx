import React, { useState } from 'react';
import { Copy, Download, ChevronDown, FileText, Code2, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { trackToolUsed } from '@/lib/analytics';
import { toast } from 'sonner';

export interface MarkdownActionDockProps {
  markdown: string;
  safeHtml: string;
  hasContent: boolean;
  onDownloadMd: () => void;
  onDownloadHtml: () => void;
  isFr: boolean;
}

export function MarkdownActionDock({
  markdown,
  safeHtml,
  hasContent,
  onDownloadMd,
  onDownloadHtml,
  isFr,
}: MarkdownActionDockProps) {
  const [copiedType, setCopiedType] = useState<'md' | 'html' | null>(null);

  const handleCopy = async (type: 'md' | 'html') => {
    if (!hasContent) return;
    const content = type === 'md' ? markdown : safeHtml;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(type);
      trackToolUsed('markdown-preview', type === 'md' ? 'copy-md' : 'copy-html');
      toast.success(
        type === 'md'
          ? (isFr ? 'Markdown copié dans le presse-papier' : 'Markdown copied to clipboard')
          : (isFr ? 'Code HTML copié dans le presse-papier' : 'HTML code copied to clipboard')
      );
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast.error(isFr ? 'Échec de la copie' : 'Failed to copy');
    }
  };

  return (
    <div
      data-testid="markdown-output-action-dock"
      className="w-full sm:w-auto inline-flex items-stretch h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden shrink-0"
    >
      {/* 1. Menu Copier (Markdown & HTML) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={!hasContent}
            aria-label={isFr ? 'Menu de copie' : 'Copy menu'}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            {copiedType ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  {copiedType === 'md' ? 'MD copié !' : 'HTML copié !'}
                </span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-zinc-500" />
                <span>{isFr ? 'Copier' : 'Copy'}</span>
                <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1">
          <DropdownMenuItem
            onClick={() => handleCopy('md')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-zinc-500" />
            <span>{isFr ? 'Copier Markdown' : 'Copy Markdown'}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleCopy('html')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-zinc-500" />
            <span>{isFr ? 'Copier HTML' : 'Copy HTML'}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 2. Menu Télécharger (.md & .html) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={!hasContent}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isFr ? 'Télécharger' : 'Download'}</span>
            <ChevronDown className="w-3 h-3 ml-0.5 opacity-80" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 p-1">
          <DropdownMenuItem
            onSelect={onDownloadMd}
            className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <FileText className="w-4 h-4 text-zinc-500 shrink-0" />
            <div>
              <div className="font-medium text-zinc-900 dark:text-zinc-100">{isFr ? 'Document Markdown' : 'Markdown Document'}</div>
              <div className="text-[10px] text-zinc-400">{isFr ? 'Fichier source .md' : 'Source .md file'}</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={onDownloadHtml}
            className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <Code2 className="w-4 h-4 text-zinc-500 shrink-0" />
            <div>
              <div className="font-medium text-zinc-900 dark:text-zinc-100">{isFr ? 'Page Web HTML' : 'HTML Web Page'}</div>
              <div className="text-[10px] text-zinc-400">{isFr ? 'Fichier autonome .html avec CSS' : 'Standalone .html file with CSS'}</div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
