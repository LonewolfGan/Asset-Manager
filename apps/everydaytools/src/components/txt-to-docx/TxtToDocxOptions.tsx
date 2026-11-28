import React from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type {
  TxtToDocxOptions as OptionsType,
  FontFamily,
  FontSize,
  LineSpacing,
  MarginSize,
} from '@/lib/txt-to-docx-logic';

export interface TxtToDocxOptionsProps {
  options: OptionsType;
  onOptionsChange: (opts: OptionsType) => void;
  isFr: boolean;
}

const FONT_CHOICES: Array<{ id: FontFamily; label: string; descFr: string; descEn: string }> = [
  { id: 'Calibri', label: 'Calibri', descFr: 'Moderne Office (Standard)', descEn: 'Modern Office (Default)' },
  { id: 'Arial', label: 'Arial', descFr: 'Neutre & Lisible', descEn: 'Clean & Neutral' },
  { id: 'Times New Roman', label: 'Times', descFr: 'Éditorial classique', descEn: 'Classic Editorial' },
  { id: 'Courier New', label: 'Courier', descFr: 'Monospace (Code & Logs)', descEn: 'Monospace (Code & Logs)' },
];

const SIZE_CHOICES: Array<{ id: FontSize; label: string }> = [
  { id: 10, label: '10 pt' },
  { id: 11, label: '11 pt' },
  { id: 12, label: '12 pt' },
  { id: 14, label: '14 pt' },
];

const SPACING_CHOICES: Array<{ id: LineSpacing; label: string; descFr: string; descEn: string }> = [
  { id: 'single', label: '1.0', descFr: 'Simple', descEn: 'Single' },
  { id: '1.15', label: '1.15', descFr: 'Standard Word', descEn: 'Word Default' },
  { id: '1.5', label: '1.5', descFr: 'Confort', descEn: '1.5 Lines' },
  { id: 'double', label: '2.0', descFr: 'Double', descEn: 'Double' },
];

const MARGIN_CHOICES: Array<{ id: MarginSize; labelFr: string; labelEn: string; value: string }> = [
  { id: 'compact', labelFr: 'Étroites', labelEn: 'Narrow', value: '1,27 cm' },
  { id: 'normal', labelFr: 'Standard', labelEn: 'Normal', value: '2,54 cm' },
  { id: 'wide', labelFr: 'Larges', labelEn: 'Wide', value: '3,81 cm' },
];

export function TxtToDocxOptions({
  options,
  onOptionsChange,
  isFr,
}: TxtToDocxOptionsProps) {
  const update = (partial: Partial<OptionsType>) => {
    onOptionsChange({ ...options, ...partial });
  };

  const currentFont = options.fontFamily ?? 'Calibri';
  const currentSize = options.fontSize ?? 11;
  const currentSpacing = options.lineSpacing ?? '1.15';
  const currentMargin = options.margin ?? 'normal';
  const currentLineNumbers = options.lineNumbers === true;

  return (
    <div className="space-y-6 pt-2">
      {/* 1. Typographie & Corps du texte */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Police Word */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Police Word' : 'Word Font'}
          </Label>
          <div className="grid grid-cols-2 gap-2">
            {FONT_CHOICES.map((f) => {
              const isSelected = currentFont === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => update({ fontFamily: f.id })}
                  className={`py-2 px-2.5 rounded-xl border text-center transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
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

        {/* Taille du texte */}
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
                  aria-pressed={isSelected}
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

      {/* 2. Interligne & Marges de page */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Interligne */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Interligne' : 'Line Spacing'}
          </Label>
          <div className="grid grid-cols-4 gap-2">
            {SPACING_CHOICES.map((sp) => {
              const isSelected = currentSpacing === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => update({ lineSpacing: sp.id })}
                  className={`py-2 px-1.5 rounded-xl border text-center transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100 font-semibold shadow-sm'
                      : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <div className="text-xs font-bold font-mono">{sp.label}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5 truncate">{isFr ? sp.descFr : sp.descEn}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Marges Word */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Marges du document' : 'Document Margins'}
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {MARGIN_CHOICES.map((m) => {
              const isSelected = currentMargin === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => update({ margin: m.id })}
                  className={`py-2 px-2 rounded-xl border text-center transition-[border-color,background-color] active:scale-[0.98] cursor-pointer ${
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
      </div>

      {/* 3. Options avancées : Numérotation des lignes */}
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
