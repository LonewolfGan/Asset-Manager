import React, { useState, useCallback } from 'react';
import {
  Download,
  Copy,
  Check,
  ChevronDown,
  FileImage,
  FileCode,
  Printer,
} from 'lucide-react';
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

export interface BarcodeActionDockProps {
  onPrint?: () => void;
  onCopyPng: () => Promise<void>;
  getSvgString: () => string;
  onDownloadPng: () => void;
  onDownloadSvg: () => void;
  disabled?: boolean;
  isFr: boolean;
}

export function BarcodeActionDock({
  onPrint,
  onCopyPng,
  getSvgString,
  onDownloadPng,
  onDownloadSvg,
  disabled = false,
  isFr,
}: BarcodeActionDockProps) {
  const [copiedType, setCopiedType] = useState<'png' | 'svg' | null>(null);

  const handleCopyPngAction = useCallback(async () => {
    if (disabled) return;
    try {
      await onCopyPng();
      setCopiedType('png');
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Handled in workflow
    }
  }, [disabled, onCopyPng]);

  const handleCopySvgAction = useCallback(async () => {
    if (disabled) return;
    try {
      const svg = getSvgString();
      await navigator.clipboard.writeText(svg);
      setCopiedType('svg');
      trackToolUsed('barcode-generator', 'copy-svg');
      toast.success(
        isFr
          ? 'Code vectoriel SVG copié dans le presse-papier'
          : 'Vector SVG code copied to clipboard'
      );
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast.error(isFr ? 'Échec de la copie SVG' : 'Failed to copy SVG');
    }
  }, [disabled, getSvgString, isFr]);

  return (
    <div className="h-9 flex flex-1 sm:flex-initial items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 overflow-hidden shadow-2xs">
      {/* Bouton Imprimer (Gauche) */}
      {onPrint && (
        <button
          type="button"
          onClick={onPrint}
          disabled={disabled}
          aria-label={isFr ? 'Imprimer le code-barres' : 'Print barcode'}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
        >
          <Printer className="w-3.5 h-3.5 text-zinc-500" />
          <span>{isFr ? 'Imprimer' : 'Print'}</span>
        </button>
      )}

      {/* Menu Copier (Milieu) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-label={isFr ? 'Menu de copie' : 'Copy menu'}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            {copiedType ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  {copiedType === 'png'
                    ? isFr
                      ? 'PNG copié !'
                      : 'PNG copied!'
                    : isFr
                    ? 'SVG copié !'
                    : 'SVG copied!'}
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
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel className="text-[11px] text-zinc-400 font-mono">
            {isFr ? 'Presse-papier' : 'Clipboard'}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleCopyPngAction}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileImage className="w-3.5 h-3.5 text-zinc-400" />
            <div className="flex flex-col">
              <span className="text-xs font-medium">
                {isFr ? 'Copier l’image PNG' : 'Copy PNG image'}
              </span>
              <span className="text-[10px] text-zinc-400">
                {isFr ? 'Format matriciel universel' : 'Universal bitmap'}
              </span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleCopySvgAction}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileCode className="w-3.5 h-3.5 text-zinc-400" />
            <div className="flex flex-col">
              <span className="text-xs font-medium">
                {isFr ? 'Copier le code SVG' : 'Copy SVG code'}
              </span>
              <span className="text-[10px] text-zinc-400">
                {isFr ? 'Vecteur balisé XML' : 'Vector markup code'}
              </span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Menu Télécharger (Droite) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-label={isFr ? 'Menu de téléchargement' : 'Download menu'}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none shadow-xs cursor-pointer select-none"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isFr ? 'Télécharger' : 'Download'}</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="text-[11px] text-zinc-400 font-mono">
            {isFr ? 'Exportation fichier' : 'File export'}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={onDownloadPng}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileImage className="w-3.5 h-3.5 text-zinc-400" />
            <div className="flex flex-col">
              <span className="text-xs font-medium">
                {isFr ? 'Image PNG (.png)' : 'PNG Image (.png)'}
              </span>
              <span className="text-[10px] text-zinc-400">
                {isFr ? 'Haute résolution raster' : 'High resolution raster'}
              </span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onDownloadSvg}
            className="cursor-pointer gap-2 py-1.5"
          >
            <FileCode className="w-3.5 h-3.5 text-zinc-400" />
            <div className="flex flex-col">
              <span className="text-xs font-medium">
                {isFr ? 'Vecteur SVG (.svg)' : 'SVG Vector (.svg)'}
              </span>
              <span className="text-[10px] text-zinc-400">
                {isFr ? 'Tracé vectoriel infini' : 'Infinite resolution vector'}
              </span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
