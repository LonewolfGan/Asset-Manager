import React from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type {
  TxtToPdfOptions as OptionsType,
  PaperSize,
  Orientation,
  MarginSize,
  FontFamily,
  FontSize,
} from '@/lib/txt-to-pdf-logic';

export interface TxtToPdfOptionsProps {
  options: OptionsType;
  onOptionsChange: (opts: OptionsType) => void;
  isFr: boolean;
}

const FONT_CHOICES: Array<{ id: FontFamily; label: string; descFr: string; descEn: string }> = [
  { id: 'Courier', label: 'Monospace', descFr: 'Courier (Code & Logs)', descEn: 'Courier (Code & Logs)' },
  { id: 'Helvetica', label: 'Sans-serif', descFr: 'Helvetica (Moderne)', descEn: 'Helvetica (Modern)' },
  { id: 'TimesRoman', label: 'Serif', descFr: 'Times (Éditorial)', descEn: 'Times (Editorial)' },
];

const SIZE_CHOICES: Array<{ id: FontSize; label: string }> = [
  { id: 10, label: '10 pt' },
  { id: 11, label: '11 pt' },
  { id: 12, label: '12 pt' },
  { id: 14, label: '14 pt' },
];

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

export function TxtToPdfOptions({
  options,
  onOptionsChange,
  isFr,
}: TxtToPdfOptionsProps) {
  const update = (partial: Partial<OptionsType>) => {
    onOptionsChange({ ...options, ...partial });
  };

  const currentFont = options.fontFamily ?? 'Courier';
  const currentSize = options.fontSize ?? 11;
  const currentPaper = options.paperSize ?? 'A4';
  const currentOrientation = options.orientation ?? 'portrait';
  const currentMargin = options.margin ?? 'normal';
  const currentLineNumbers = options.lineNumbers === true;

  return (
    <div className="space-y-6 pt-2">
      {/* 1. Typographie & Corps de texte */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Police */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Police typographique' : 'Typography'}
          </Label>
          <div className="flex gap-2">
            {FONT_CHOICES.map((f) => {
              const isSelected = currentFont === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => update({ fontFamily: f.id })}
                  className={`flex-1 py-2.5 px-2 rounded-xl border text-center transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                      : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <div className="text-xs font-bold">{f.label}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5 truncate">{isFr ? f.descFr : f.descEn}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Taille de police */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Taille du texte' : 'Font Size'}
          </Label>
          <div className="grid grid-cols-4 gap-2">
            {SIZE_CHOICES.map((s) => {
              const isSelected = currentSize === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => update({ fontSize: s.id })}
                  className={`py-2.5 px-2 rounded-xl border text-center font-mono text-xs transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100 font-bold shadow-sm'
                      : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Format de page & Orientation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Format de page */}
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

      {/* 3. Marges du document */}
      <div className="space-y-2">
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

      {/* 4. Options avancées : Numérotation des lignes */}
      <div className="p-4 rounded-xl border border-border/60 bg-base flex items-center justify-between gap-4">
        <div className="space-y-0.5">
          <Label className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 cursor-pointer">
            {isFr ? 'Numéroter les lignes de texte' : 'Line Numbering'}
          </Label>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {isFr
              ? 'Ajoute un numéro séquentiel à chaque ligne (idéal pour le code, les logs ou les scripts).'
              : 'Appends sequential line numbers on each line (ideal for code, log files, or scripts).'}
          </p>
        </div>
        <Switch
          checked={currentLineNumbers}
          onCheckedChange={(checked) => update({ lineNumbers: checked })}
        />
      </div>
    </div>
  );
}
