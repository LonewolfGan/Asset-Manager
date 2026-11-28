import React from 'react';
import { Sun, Moon, Minus, Plus } from 'lucide-react';
import { ColorPicker } from '@/components/ui/color-picker';
import { ActionTooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { type IconShape, SHAPE_OPTIONS } from '@/lib/favicon-logic';
import { ShapeGlyph } from './ShapeGlyph';

export interface FaviconStudioToolbarProps {
  previewShape: IconShape;
  onShapeChange: (shape: IconShape) => void;
  padding: number;
  onPaddingChange: (padding: number) => void;
  bgColor: string;
  onBgColorChange: (color: string) => void;
  browserTheme: 'light' | 'dark';
  onBrowserThemeChange: (theme: 'light' | 'dark') => void;
  isFr: boolean;
}

export function FaviconStudioToolbar({
  previewShape,
  onShapeChange,
  padding,
  onPaddingChange,
  bgColor,
  onBgColorChange,
  browserTheme,
  onBrowserThemeChange,
  isFr,
}: FaviconStudioToolbarProps) {
  return (
    <div
      data-testid="favicon-studio-toolbar"
      className="w-full flex items-center justify-between gap-x-4 gap-y-2.5 flex-wrap py-2.5 px-3.5 sm:px-4 bg-zinc-50/70 dark:bg-zinc-900/40 border-b border-zinc-200/80 dark:border-white/10 text-xs"
    >
      {/* Ligne 1 sur mobile : Découpe & Thème */}
      <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
        {/* Groupe 1 : Forme de découpe */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-zinc-600 dark:text-zinc-400 shrink-0">
            {isFr ? 'Découpe :' : 'Shape:'}
          </span>
          <div className="inline-flex items-center gap-0.5 bg-white dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 shadow-2xs">
            {SHAPE_OPTIONS.map((shape) => (
              <button
                key={shape.id}
                type="button"
                aria-label={isFr ? shape.labelFr : shape.labelEn}
                onClick={() => onShapeChange(shape.id)}
                className={cn(
                  'h-7 px-2 sm:px-2.5 rounded-md text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors active:scale-[0.98] select-none',
                  previewShape === shape.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                )}
              >
                <ShapeGlyph shape={shape.id} />
                <span className="hidden sm:inline">{isFr ? shape.labelFr : shape.labelEn}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Thème sur mobile */}
        <div className="flex sm:hidden items-center gap-1">
          <div className="flex items-center bg-white dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 shadow-2xs">
            <button
              type="button"
              onClick={() => onBrowserThemeChange('light')}
              aria-label={isFr ? 'Mode clair' : 'Light mode'}
              className={cn(
                'h-6 px-1.5 rounded-md flex items-center gap-1 text-[11px] cursor-pointer transition-colors active:scale-[0.98]',
                browserTheme === 'light'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              )}
            >
              <Sun className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onBrowserThemeChange('dark')}
              aria-label={isFr ? 'Mode sombre' : 'Dark mode'}
              className={cn(
                'h-6 px-1.5 rounded-md flex items-center gap-1 text-[11px] cursor-pointer transition-colors active:scale-[0.98]',
                browserTheme === 'dark'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              )}
            >
              <Moon className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="h-5 w-px bg-zinc-200/80 dark:bg-white/10 hidden xl:block" />

      {/* Ligne 2 sur mobile : Marge & Fond (avec flex-wrap fluide pour les écrans < 390px) */}
      <div className="flex items-center justify-between sm:justify-start gap-x-4 gap-y-2 w-full sm:w-auto flex-wrap">
        {/* Groupe 2 : Marge interne Safe-Area (Stepper numérique physique) */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-semibold text-zinc-600 dark:text-zinc-400 shrink-0">
            {isFr ? 'Marge :' : 'Padding:'}
          </span>
          <div className="inline-flex items-center h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-800 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden">
            <button
              type="button"
              data-testid="padding-minus"
              aria-label={isFr ? 'Réduire la marge' : 'Decrease padding'}
              onClick={() => onPaddingChange(Math.max(0, padding - 2))}
              disabled={padding <= 0}
              className="w-7 h-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 disabled:opacity-30 disabled:pointer-events-none active:scale-[0.96] transition-colors cursor-pointer select-none"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-2.5 min-w-[38px] text-center font-mono text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 select-none">
              {padding}%
            </span>
            <button
              type="button"
              data-testid="padding-plus"
              aria-label={isFr ? 'Augmenter la marge' : 'Increase padding'}
              onClick={() => onPaddingChange(Math.min(30, padding + 2))}
              disabled={padding >= 30}
              className="w-7 h-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 disabled:opacity-30 disabled:pointer-events-none active:scale-[0.96] transition-colors cursor-pointer select-none"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="h-5 w-px bg-zinc-200/80 dark:bg-white/10 hidden xl:block" />

        {/* Groupe 3 : Couleur de fond */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-semibold text-zinc-600 dark:text-zinc-400 shrink-0">
            {isFr ? 'Fond :' : 'Background:'}
          </span>
          <div className="flex items-center gap-1.5">
            <ActionTooltip label={isFr ? 'Fond transparent' : 'Transparent background'}>
              <button
                type="button"
                onClick={() => onBgColorChange('transparent')}
                className={cn(
                  'h-7 px-2 rounded-lg border text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors active:scale-[0.98]',
                  bgColor === 'transparent'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-medium shadow-2xs'
                    : 'bg-white dark:bg-zinc-800 border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                )}
              >
                <span className="w-2.5 h-2.5 rounded-full border border-black/10 dark:border-white/20 shrink-0 bg-[radial-gradient(#999_1px,transparent_1px)] [background-size:3px_3px]" />
                <span>{isFr ? 'Transparent' : 'Transparent'}</span>
              </button>
            </ActionTooltip>

            <ColorPicker
              value={bgColor === 'transparent' ? '#ffffff' : bgColor}
              onChange={(newHex) => onBgColorChange(newHex)}
            >
              <div
                role="button"
                tabIndex={0}
                aria-label={isFr ? 'Choisir une couleur de fond' : 'Choose background color'}
                className={cn(
                  'h-7 px-2 rounded-lg border text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors active:scale-[0.98]',
                  bgColor !== 'transparent'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-medium shadow-2xs'
                    : 'bg-white dark:bg-zinc-800 border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                )}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/10 dark:border-white/20 shrink-0"
                  style={{ backgroundColor: bgColor === 'transparent' ? '#ffffff' : bgColor }}
                />
                <span className="font-mono">
                  {bgColor === 'transparent' ? (isFr ? 'Couleur' : 'Color') : bgColor.toUpperCase()}
                </span>
              </div>
            </ColorPicker>
          </div>
        </div>
      </div>

      <div className="h-5 w-px bg-zinc-200/80 dark:bg-white/10 hidden xl:block" />

      {/* Groupe 4 : Thème du Mockup sur écran large */}
      <div className="hidden sm:flex items-center gap-2">
        <div className="flex items-center bg-white dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 shadow-2xs">
          <button
            type="button"
            onClick={() => onBrowserThemeChange('light')}
            className={cn(
              'h-6 px-2 rounded-md flex items-center gap-1 text-[11px] cursor-pointer transition-colors active:scale-[0.98]',
              browserTheme === 'light'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            )}
          >
            <Sun className="w-3 h-3" />
            <span>{isFr ? 'Clair' : 'Light'}</span>
          </button>
          <button
            type="button"
            onClick={() => onBrowserThemeChange('dark')}
            className={cn(
              'h-6 px-2 rounded-md flex items-center gap-1 text-[11px] cursor-pointer transition-colors active:scale-[0.98]',
              browserTheme === 'dark'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            )}
          >
            <Moon className="w-3 h-3" />
            <span>{isFr ? 'Sombre' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
