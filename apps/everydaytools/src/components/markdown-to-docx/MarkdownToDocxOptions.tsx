import React from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { MarkdownToDocxOptions as OptionsType } from '@/lib/markdown-to-docx-logic';

export interface MarkdownToDocxOptionsProps {
  options: OptionsType;
  onOptionsChange: (opts: OptionsType) => void;
  isFr: boolean;
}

const FONT_CHOICES = [
  { id: 'Calibri', subtitleFr: 'Défaut Word', subtitleEn: 'Word Default' },
  { id: 'Arial', subtitleFr: 'Sans-serif épuré', subtitleEn: 'Clean Sans-serif' },
  { id: 'Times New Roman', subtitleFr: 'Classique', subtitleEn: 'Classic Serif' },
  { id: 'Georgia', subtitleFr: 'Éditorial', subtitleEn: 'Editorial Serif' },
];

const FONT_SIZE_CHOICES = [10, 11, 12, 14];

export function MarkdownToDocxOptions({
  options,
  onOptionsChange,
  isFr,
}: MarkdownToDocxOptionsProps) {
  const update = (partial: Partial<OptionsType>) => {
    onOptionsChange({ ...options, ...partial });
  };

  return (
    <div className="space-y-6 pt-2">
      {/* 1. Typographie / Police */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
          {isFr ? 'Police principale du document' : 'Main Document Font'}
        </Label>
        <div className="grid grid-cols-2 gap-2">
          {FONT_CHOICES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => update({ font: f.id })}
              className={`p-3 rounded-xl border text-left transition-[border-color,background-color] cursor-pointer ${
                (options.font ?? 'Calibri') === f.id
                  ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100'
                  : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <div className="text-xs font-bold font-mono">{f.id}</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                {isFr ? f.subtitleFr : f.subtitleEn}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Taille de police */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
          {isFr ? 'Taille du corps de texte (pt)' : 'Body Font Size (pt)'}
        </Label>
        <div className="flex gap-2">
          {FONT_SIZE_CHOICES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => update({ fontSize: size })}
              className={`flex-1 py-2 rounded-xl border text-xs font-mono font-bold transition-[border-color,background-color] cursor-pointer ${
                (options.fontSize ?? 11) === size
                  ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100'
                  : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {size} pt
            </button>
          ))}
        </div>
      </div>

      {/* 3. Bordures des tableaux GFM */}
      <div className="pt-2 border-t border-border/40">
        <div className="flex items-center justify-between p-3 rounded-xl bg-surface/50 border border-border/40">
          <div>
            <Label className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              {isFr ? 'Bordures des tableaux' : 'Table Borders'}
            </Label>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              {isFr
                ? 'Applique des bordures fines élégantes sur les tableaux GFM'
                : 'Applies fine elegant borders to GFM tables in Word'}
            </p>
          </div>
          <Switch
            checked={options.tableBorders !== false}
            onCheckedChange={(checked) => update({ tableBorders: checked })}
          />
        </div>
      </div>
    </div>
  );
}
