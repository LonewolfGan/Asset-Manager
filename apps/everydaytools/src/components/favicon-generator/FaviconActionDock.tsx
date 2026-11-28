import React, { useState, useRef, useEffect } from 'react';
import { Copy, Download, ChevronDown, Check, Loader2, Code2, FileCode, Image as ImageIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { trackToolUsed } from '@/lib/analytics';
import { toast } from 'sonner';

export interface FaviconActionDockProps {
  hasFile: boolean;
  isProcessing: boolean;
  isFr: boolean;
  htmlSnippet: string;
  webmanifestSnippet: string;
  onGenerateZip: () => void;
  onDownloadSingle: (size: number, filename: string) => void;
}

export function FaviconActionDock({
  hasFile,
  isProcessing,
  isFr,
  htmlSnippet,
  webmanifestSnippet,
  onGenerateZip,
  onDownloadSingle,
}: FaviconActionDockProps) {
  const [copiedType, setCopiedType] = useState<'html' | 'manifest' | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async (type: 'html' | 'manifest') => {
    if (!hasFile) return;
    const content = type === 'html' ? htmlSnippet : webmanifestSnippet;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(type);
      trackToolUsed('favicon-generator', type === 'html' ? 'copy-html' : 'copy-manifest');
      toast.success(
        type === 'html'
          ? (isFr ? 'Balises HTML copiées dans le presse-papier' : 'HTML tags copied to clipboard')
          : (isFr ? 'Manifest PWA copié dans le presse-papier' : 'PWA Manifest copied to clipboard')
      );
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast.error(isFr ? 'Échec de la copie' : 'Failed to copy');
    }
  };

  return (
    <div
      data-testid="favicon-action-dock"
      className="w-full lg:w-auto flex items-stretch h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden shrink-0"
    >
      {/* 1. Menu Copier (HTML & WebManifest) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={!hasFile || isProcessing}
            aria-label={isFr ? 'Menu de copie de code' : 'Code copy menu'}
            className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            {copiedType ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  {copiedType === 'html' ? (isFr ? 'HTML copié !' : 'HTML copied!') : (isFr ? 'JSON copié !' : 'JSON copied!')}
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
        <DropdownMenuContent align="start" className="w-[calc(100vw-2rem)] max-w-[240px] sm:w-52 p-1">
          <DropdownMenuItem
            onSelect={() => handleCopy('html')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-zinc-500" />
            <div>
              <div className="font-medium">{isFr ? 'Balises <link> HTML' : 'HTML <link> Tags'}</div>
              <div className="text-[10px] text-zinc-400">{isFr ? 'Pour le <head> de votre site' : 'For your site <head>'}</div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => handleCopy('manifest')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5 text-zinc-500" />
            <div>
              <div className="font-medium">{isFr ? 'Manifest JSON PWA' : 'PWA Manifest JSON'}</div>
              <div className="text-[10px] text-zinc-400">{isFr ? 'site.webmanifest complet' : 'Full site.webmanifest'}</div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 2. Menu Télécharger (Pack ZIP complet ou taille individuelle) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={!hasFile || isProcessing}
            className="flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{isFr ? 'Génération...' : 'Generating...'}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{isFr ? 'Télécharger' : 'Download'}</span>
                <ChevronDown className="w-3 h-3 ml-0.5 opacity-80" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[calc(100vw-2rem)] max-w-[260px] sm:w-60 p-1">
          <DropdownMenuItem
            onSelect={onGenerateZip}
            className="flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                {isFr ? 'Pack Complet (.ZIP)' : 'Full Pack (.ZIP)'}
              </div>
              <div className="text-[10px] text-zinc-400">
                {isFr ? 'Toutes tailles + .ico + manifest' : 'All sizes + .ico + manifest'}
              </div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1" />
          <DropdownMenuLabel className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            {isFr ? 'Formats individuels' : 'Single formats'}
          </DropdownMenuLabel>
          <DropdownMenuItem
            onSelect={() => onDownloadSingle(48, 'favicon.ico')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-zinc-500" />
            <span>favicon.ico (Multi-taille)</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => onDownloadSingle(180, 'apple-touch-icon.png')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-zinc-500" />
            <span>apple-touch-icon.png (180×180)</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => onDownloadSingle(32, 'favicon-32x32.png')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-zinc-500" />
            <span>favicon-32x32.png</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => onDownloadSingle(16, 'favicon-16x16.png')}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-zinc-500" />
            <span>favicon-16x16.png</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
