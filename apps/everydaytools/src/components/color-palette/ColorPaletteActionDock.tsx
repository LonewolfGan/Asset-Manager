import React, { useState } from 'react';
import {
  RefreshCw,
  Eye,
  Copy,
  Download,
  ChevronDown,
  Code,
  FileCode,
  FileText,
  Braces,
  Check,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ActionTooltip } from '@/components/ui/tooltip';
import { trackToolUsed } from '@/lib/analytics';
import {
  exportHexList,
  exportCssVariables,
  exportTailwindColors,
  exportSvg,
  exportJson,
} from '@/lib/color-palette-export';
import type { PaletteColor } from '@/lib/color-palette-logic';

interface ColorPaletteActionDockProps {
  palette: PaletteColor[];
  isRefreshing: boolean;
  onRegenerate: () => void;
  onOpenMockupModal: () => void;
  onCopyCode: (code: string, label: string) => void;
  onDownload: (content: string, filename: string, mimeType: string) => void;
  isFr: boolean;
}

export function ColorPaletteActionDock({
  palette,
  isRefreshing,
  onRegenerate,
  onOpenMockupModal,
  onCopyCode,
  onDownload,
  isFr,
}: ColorPaletteActionDockProps) {
  const [copiedHex, setCopiedHex] = useState(false);

  const handleCopyHexList = async () => {
    try {
      const text = exportHexList(palette);
      await navigator.clipboard.writeText(text);
      trackToolUsed('color-palette', 'copy-hex-list');
      setCopiedHex(true);
      setTimeout(() => setCopiedHex(false), 2000);
    } catch {
      // Fallback si clipboard API non disponible
      onCopyCode(exportHexList(palette), isFr ? 'Liste HEX' : 'HEX List');
    }
  };

  return (
    <div className="w-full sm:w-auto inline-flex items-stretch rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden">
      {/* 1. Régénérer */}
      <ActionTooltip
        label={isFr ? 'Générer une nouvelle palette (ou Espace)' : 'Generate new palette (or Space)'}
        side="bottom"
      >
        <button
          type="button"
          onClick={onRegenerate}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer active:scale-[0.98] ${
            isRefreshing ? 'bg-zinc-100 dark:bg-zinc-800' : ''
          }`}
          aria-label={isFr ? 'Générer la palette' : 'Generate palette'}
        >
          <RefreshCw
            className={`w-3.5 h-3.5 shrink-0 transition-transform ${isRefreshing ? 'animate-spin' : ''}`}
          />
          <span className="text-[11px] sm:text-xs">{isFr ? 'Générer' : 'Generate'}</span>
        </button>
      </ActionTooltip>

      {/* 2. Aperçu (Mises en situation) */}
      <ActionTooltip
        label={isFr ? 'Visualiser la palette sur des maquettes réelles' : 'Preview palette in real mockups'}
        side="bottom"
      >
        <button
          type="button"
          onClick={onOpenMockupModal}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer active:scale-[0.98]"
          aria-label={isFr ? 'Aperçu en situation' : 'Mockup preview'}
        >
          <Eye className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
          <span className="text-[11px] sm:text-xs">{isFr ? 'Aperçu' : 'Preview'}</span>
        </button>
      </ActionTooltip>

      {/* 3. Menu de copie */}
      <DropdownMenu>
        <ActionTooltip label={isFr ? 'Copier la palette (HEX, CSS, Tailwind)' : 'Copy palette (HEX, CSS, Tailwind)'} side="bottom">
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer active:scale-[0.98]"
              aria-label={isFr ? 'Menu de copie' : 'Copy menu'}
            >
              {copiedHex ? (
                <Check className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
              )}
              <span className="text-[11px] sm:text-xs">
                {copiedHex ? (isFr ? 'Copié !' : 'Copied!') : (isFr ? 'Copier' : 'Copy')}
              </span>
              <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
            </button>
          </DropdownMenuTrigger>
        </ActionTooltip>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={handleCopyHexList} className="cursor-pointer">
            <Copy className="w-3.5 h-3.5 mr-2 text-zinc-500" />
            <span>{isFr ? 'Copier liste HEX' : 'Copy HEX list'}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onCopyCode(exportCssVariables(palette), isFr ? 'Variables CSS' : 'CSS Variables')}
            className="cursor-pointer"
          >
            <Code className="w-3.5 h-3.5 mr-2 text-zinc-500" />
            <span>{isFr ? 'Copier variables CSS' : 'Copy CSS variables'}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onCopyCode(exportTailwindColors(palette), isFr ? 'Config Tailwind' : 'Tailwind Config')}
            className="cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5 mr-2 text-zinc-500" />
            <span>{isFr ? 'Copier config Tailwind' : 'Copy Tailwind config'}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 4. Menu de téléchargement (Signature Orange CTA) */}
      <DropdownMenu>
        <ActionTooltip label={isFr ? 'Exporter la palette en fichier' : 'Export palette file'} side="bottom">
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-95 transition-opacity cursor-pointer active:scale-[0.98]"
              aria-label={isFr ? 'Menu d\'exportation' : 'Export menu'}
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[11px] sm:text-xs">{isFr ? 'Exporter' : 'Export'}</span>
              <ChevronDown className="w-3 h-3 opacity-80 shrink-0" />
            </button>
          </DropdownMenuTrigger>
        </ActionTooltip>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem
            onClick={() => onDownload(exportSvg(palette), 'palette.svg', 'image/svg+xml')}
            className="cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 mr-2 text-zinc-500" />
            <span>{isFr ? 'Palette vectorielle (.svg)' : 'Vector palette (.svg)'}</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => onDownload(exportJson(palette), 'palette.json', 'application/json')}
            className="cursor-pointer"
          >
            <Braces className="w-3.5 h-3.5 mr-2 text-zinc-500" />
            <span>{isFr ? 'Fichier palette (.json)' : 'Palette file (.json)'}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
