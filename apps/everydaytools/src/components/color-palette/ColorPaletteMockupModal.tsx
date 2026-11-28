import React from 'react';
import { Palette, Box, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ActionTooltip } from '@/components/ui/tooltip';
import { describeColor, type PaletteColor } from '@/lib/color-palette-logic';
import { PosterTriptychMockup } from './mockups/PosterTriptychMockup';
import { BrandManualMockup } from './mockups/BrandManualMockup';

interface ColorPaletteMockupModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  palette: PaletteColor[];
  isFr: boolean;
}

export function ColorPaletteMockupModal({
  isOpen,
  onOpenChange,
  palette,
  isFr,
}: ColorPaletteMockupModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose={true}
        className="w-full max-w-[96vw] sm:max-w-[90vw] md:max-w-[1100px] h-[90vh] sm:h-[720px] max-h-[95vh] flex flex-col p-0 overflow-hidden bg-[#FAF9F6] dark:bg-[#09090b] border border-zinc-200/90 dark:border-white/10 rounded-2xl shadow-2xl"
      >
        <Tabs defaultValue="poster" className="flex flex-col h-full w-full">
          {/* EN-TÊTE RESPONSIVE DU MODAL - FOND UNIFIÉ AVEC LE MODAL */}
          <DialogHeader className="px-4 py-3 sm:px-6 sm:h-16 border-b border-zinc-200/80 dark:border-white/10 bg-[#FAF9F6] dark:bg-[#09090b] shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="pr-8 sm:pr-0">
              <DialogTitle className="text-sm sm:text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50 truncate">
                {isFr ? 'Mises en situation chromatiques' : 'Chromatic Mockups'}
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400 mt-0.5 hidden sm:block">
                {isFr
                  ? "Triptyque d'affiches et sculpture optique 3D."
                  : 'Contemporary art posters and 3D optical sculpture.'}
              </DialogDescription>
            </div>

            {/* 2 ONGLETS UNIQUEMENT (AFFICHES ET SCULPTURE 3D) */}
            <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:flex h-9 p-0.5 bg-zinc-200/60 dark:bg-zinc-800/80 rounded-lg">
              <TabsTrigger value="poster" className="gap-1.5 text-xs px-3.5 cursor-pointer">
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span>{isFr ? 'Affiches' : 'Posters'}</span>
              </TabsTrigger>
              <TabsTrigger value="brand" className="gap-1.5 text-xs px-3.5 cursor-pointer">
                <Box className="w-3.5 h-3.5 shrink-0" />
                <span>{isFr ? 'Sculpture 3D' : '3D Sculpture'}</span>
              </TabsTrigger>
            </TabsList>
          </DialogHeader>

          {/* ZONE DE CANVAS AVEC FOND DOT STYLE UNIFIÉ AVEC TOUT LE MODAL */}
          <div className="flex-1 w-full p-2 sm:p-6 flex items-center justify-center overflow-x-auto overflow-y-auto bg-[#FAF9F6] dark:bg-[#09090b] relative min-h-[300px]">
            <div
              className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-40"
              style={{
                backgroundImage: 'radial-gradient(circle, rgba(120, 120, 130, 0.4) 1.5px, transparent 1.5px)',
                backgroundSize: '20px 20px',
              }}
            />

            <TabsContent
              value="poster"
              className="h-full w-full flex items-center justify-center m-0 data-[state=inactive]:hidden relative z-10"
            >
              <div className="m-auto flex items-center justify-center origin-center scale-[0.40] xs:scale-[0.48] sm:scale-75 md:scale-90 lg:scale-100 transition-transform duration-200 shrink-0">
                <PosterTriptychMockup palette={palette} isFr={isFr} />
              </div>
            </TabsContent>

            <TabsContent
              value="brand"
              className="h-full w-full flex items-center justify-center m-0 data-[state=inactive]:hidden relative z-10"
            >
              <div className="m-auto flex items-center justify-center origin-center scale-[0.40] xs:scale-[0.48] sm:scale-75 md:scale-90 lg:scale-100 transition-transform duration-200 shrink-0">
                <BrandManualMockup palette={palette} isFr={isFr} />
              </div>
            </TabsContent>
          </div>

          {/* PIED DE PAGE RESPONSIVE DU MODAL - FOND UNIFIÉ AVEC LE MODAL */}
          <div className="px-4 py-2.5 sm:px-6 sm:h-14 border-t border-zinc-200/80 dark:border-white/10 bg-[#FAF9F6] dark:bg-[#09090b] shrink-0 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="text-xs text-zinc-400 font-mono hidden md:inline shrink-0">
                {isFr ? 'Palette active :' : 'Active palette:'}
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {palette.map((c) => (
                  <ActionTooltip key={c.id} label={`${describeColor(c.hex, isFr)} (${c.hex})`} side="top">
                    <div
                      style={{ backgroundColor: c.hex }}
                      className="w-5 h-5 rounded-md border border-black/10 dark:border-white/10 shadow-2xs shrink-0 cursor-default"
                    />
                  </ActionTooltip>
                ))}
              </div>
            </div>

            {/* BOUTON FERMER AVEC ICÔNE ET TEXTE CLOSE */}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0 active:scale-[0.98] shadow-2xs"
            >
              <X className="w-3.5 h-3.5 opacity-70" />
              <span>{isFr ? 'Fermer' : 'Close'}</span>
            </button>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
