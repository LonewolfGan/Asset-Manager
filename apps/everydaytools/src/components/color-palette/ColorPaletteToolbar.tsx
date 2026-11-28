import React from 'react';
import { ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { ColorPaletteActionDock } from './ColorPaletteActionDock';
import type { PaletteColor, HarmonyMode } from '@/lib/color-palette-logic';
import type { ColorFormat, HarmonyOption } from '@/hooks/use-color-palette-workflow';

interface ColorPaletteToolbarProps {
  mode: HarmonyMode;
  count: number;
  format: ColorFormat;
  palette: PaletteColor[];
  harmonyModes: HarmonyOption[];
  isRefreshing: boolean;
  onModeChange: (newMode: HarmonyMode) => void;
  onCountChange: (newCount: number) => void;
  onFormatChange: (newFormat: ColorFormat) => void;
  onRegenerate: () => void;
  onOpenMockupModal: () => void;
  onCopyCode: (code: string, label: string) => void;
  onDownload: (content: string, filename: string, mimeType: string) => void;
  isFr: boolean;
}

export function ColorPaletteToolbar({
  mode,
  count,
  format,
  palette,
  harmonyModes,
  isRefreshing,
  onModeChange,
  onCountChange,
  onFormatChange,
  onRegenerate,
  onOpenMockupModal,
  onCopyCode,
  onDownload,
  isFr,
}: ColorPaletteToolbarProps) {
  const activeMode = harmonyModes.find((m) => m.id === mode) || harmonyModes[0];

  return (
    <div className="p-3 sm:px-6 sm:py-3.5 border-b border-zinc-200/80 dark:border-white/10 bg-zinc-50/70 dark:bg-zinc-900/40 flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3">
      {/* Contrôles de Configuration : Mode, Teintes et Format (2 sous-lignes fluides sur mobile, 1 ligne sur desktop) */}
      <div className="w-full md:w-auto flex flex-col md:flex-row md:items-center gap-2 sm:gap-3">
        {/* Ligne 1 sur mobile : Sélecteur de Mode (Gauche) et Format chromatique (Droite) */}
        <div className="flex items-center justify-between md:justify-start gap-2">
          {/* Sélecteur de Mode d'Harmonie */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer active:scale-[0.98] shadow-2xs"
              >
                <span>{activeMode?.label}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 ml-0.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              {harmonyModes.map((m) => (
                <DropdownMenuItem
                  key={m.id}
                  onClick={() => onModeChange(m.id)}
                  className="flex flex-col items-start gap-0.5 cursor-pointer py-1.5"
                >
                  <span
                    className={`text-xs font-medium ${
                      mode === m.id ? 'text-[var(--accent)] font-semibold' : 'text-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {m.label}
                  </span>
                  <span className="text-[11px] text-zinc-400">{m.desc}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Format chromatique (HEX / RGB / HSL) */}
          <div className="h-8 flex items-center p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs">
            {(['hex', 'rgb', 'hsl'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => onFormatChange(fmt)}
                className={`h-7 px-2.5 flex items-center justify-center rounded-md font-mono text-[11px] uppercase transition-colors cursor-pointer active:scale-[0.98] ${
                  format === fmt
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Ligne 2 sur mobile : Quantité de teintes 3 à 8 (Pleine largeur sur mobile avec segments égaux) */}
        <div className="h-8 flex items-center justify-between md:justify-start p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs">
          {[3, 4, 5, 6, 7, 8].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onCountChange(p)}
              className={`flex-1 md:flex-initial w-auto md:w-7 h-7 flex items-center justify-center rounded-md font-mono text-xs transition-colors cursor-pointer active:scale-[0.96] ${
                count === p
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold shadow-2xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Droite : Dock d'Actions Unifié physique [ Régénérer | Aperçu | Copier ⌄ | Télécharger ⌄ ] */}
      <ColorPaletteActionDock
        palette={palette}
        isRefreshing={isRefreshing}
        onRegenerate={onRegenerate}
        onOpenMockupModal={onOpenMockupModal}
        onCopyCode={onCopyCode}
        onDownload={onDownload}
        isFr={isFr}
      />
    </div>
  );
}
