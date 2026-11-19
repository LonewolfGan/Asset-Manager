import React from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type {
  HtmlToPdfOptions as OptionsType,
  PaperSize,
  Orientation,
  MarginSize,
} from '@/lib/html-to-pdf-logic';

export interface HtmlToPdfOptionsProps {
  options: OptionsType;
  onOptionsChange: (opts: OptionsType) => void;
  isFr: boolean;
}

const PAPER_CHOICES: Array<{ id: PaperSize; label: string; descFr: string; descEn: string }> = [
  { id: 'A4', label: 'A4', descFr: '210 × 297 mm (Standard ISO)', descEn: '210 × 297 mm (ISO Standard)' },
  { id: 'Letter', label: 'US Letter', descFr: '8.5 × 11 pouces (Standard US)', descEn: '8.5 × 11 in (US Standard)' },
];

const ORIENTATION_CHOICES: Array<{ id: Orientation; labelFr: string; labelEn: string }> = [
  { id: 'portrait', labelFr: 'Portrait (Vertical)', labelEn: 'Portrait (Vertical)' },
  { id: 'landscape', labelFr: 'Paysage (Horizontal)', labelEn: 'Landscape (Horizontal)' },
];

const MARGIN_CHOICES: Array<{ id: MarginSize; labelFr: string; labelEn: string; value: string }> = [
  { id: 'none', labelFr: 'Pleine page', labelEn: 'Full-bleed', value: '0 mm' },
  { id: 'compact', labelFr: 'Étroites', labelEn: 'Compact', value: '10 mm' },
  { id: 'normal', labelFr: 'Standard', labelEn: 'Normal', value: '20 mm' },
  { id: 'wide', labelFr: 'Larges', labelEn: 'Wide', value: '30 mm' },
];

export function HtmlToPdfOptions({
  options,
  onOptionsChange,
  isFr,
}: HtmlToPdfOptionsProps) {
  const update = (partial: Partial<OptionsType>) => {
    onOptionsChange({ ...options, ...partial });
  };

  const currentPaper = options.paperSize ?? 'A4';
  const currentOrientation = options.orientation ?? 'portrait';
  const currentMargin = options.margin ?? 'normal';
  const currentPrintBg = options.printBackground !== false;

  return (
    <div className="space-y-6 pt-2">
      {/* 1. Format du papier & Orientation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Format du papier */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Format de page' : 'Paper Format'}
          </Label>
          <div className="flex gap-2">
            {PAPER_CHOICES.map((p) => {
              const isSelected = currentPaper === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => update({ paperSize: p.id })}
                  className={`flex-1 py-2.5 px-3 rounded-xl border text-center transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                      : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <div className="text-xs font-bold font-mono">{p.label}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">{isFr ? p.descFr : p.descEn}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Orientation */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Orientation' : 'Orientation'}
          </Label>
          <div className="flex gap-2">
            {ORIENTATION_CHOICES.map((o) => {
              const isSelected = currentOrientation === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => update({ orientation: o.id })}
                  className={`flex-1 py-2.5 px-3 rounded-xl border text-center transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                      : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <div className="text-xs font-medium">{isFr ? o.labelFr : o.labelEn}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Marges du document */}
      <div className="space-y-2 pt-2 border-t border-border/40">
        <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
          {isFr ? 'Marges du document' : 'Document Margins'}
        </Label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MARGIN_CHOICES.map((m) => {
            const isSelected = currentMargin === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => update({ margin: m.id })}
                className={`py-2 px-3 rounded-xl border text-center transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
                  isSelected
                    ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                    : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <div className="text-xs font-medium">{isFr ? m.labelFr : m.labelEn}</div>
                <div className="text-[10px] text-zinc-500 font-mono mt-0.5">{m.value}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Arrière-plans & Graphismes d'impression */}
      <div className="pt-2 border-t border-border/40">
        <div className="flex items-center justify-between p-3 rounded-xl bg-surface/50 border border-border/40">
          <div>
            <Label className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              {isFr ? 'Imprimer les arrière-plans et couleurs' : 'Print Background Graphics'}
            </Label>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              {isFr
                ? 'Préserve les couleurs de fond, ombres et éléments graphiques CSS'
                : 'Preserves CSS background colors, shadows and graphical elements'}
            </p>
          </div>
          <Switch
            checked={currentPrintBg}
            onCheckedChange={(checked) => update({ printBackground: checked })}
          />
        </div>
      </div>
    </div>
  );
}
