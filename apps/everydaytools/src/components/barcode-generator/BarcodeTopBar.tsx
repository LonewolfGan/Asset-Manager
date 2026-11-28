import React from 'react';
import type { BarcodeSymbology, BarcodeValidationResult } from '@/lib/barcode-logic';
import { BarcodeActionDock } from './BarcodeActionDock';

export interface BarcodeTopBarProps {
  symbologies: BarcodeSymbology[];
  symbologyId: string;
  onSelectSymbology: (symbology: BarcodeSymbology) => void;
  validation: BarcodeValidationResult;
  onPrint: () => void;
  onCopyPng: () => Promise<void>;
  getSvgString: () => string;
  onDownloadPng: () => void;
  onDownloadSvg: () => void;
  isFr: boolean;
}

export function BarcodeTopBar({
  symbologies,
  symbologyId,
  onSelectSymbology,
  validation,
  onPrint,
  onCopyPng,
  getSvgString,
  onDownloadPng,
  onDownloadSvg,
  isFr,
}: BarcodeTopBarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-white/10">
      {/* Sélecteur de Symbologies GS1 / Logistique avec défilement fluide sans coupure */}
      <div className="h-9 flex items-center gap-1 p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-800/40 overflow-x-auto no-scrollbar snap-x shrink-0 max-w-full">
        {symbologies.map((symb) => (
          <button
            key={symb.id}
            type="button"
            onClick={() => onSelectSymbology(symb)}
            className={`h-full px-3 text-xs rounded-md transition-colors font-medium cursor-pointer shrink-0 snap-start select-none whitespace-nowrap active:scale-[0.98] ${
              symbologyId === symb.id
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {symb.name}
          </button>
        ))}
      </div>

      {/* Dock d'actions unifié standardisé [ Imprimer | Copier | Télécharger ] */}
      <div className="flex items-center gap-2 w-full lg:w-auto lg:ml-auto justify-end">
        <BarcodeActionDock
          onPrint={validation.isValid ? onPrint : undefined}
          onCopyPng={onCopyPng}
          getSvgString={getSvgString}
          onDownloadPng={onDownloadPng}
          onDownloadSvg={onDownloadSvg}
          disabled={!validation.isValid}
          isFr={isFr}
        />
      </div>
    </div>
  );
}
