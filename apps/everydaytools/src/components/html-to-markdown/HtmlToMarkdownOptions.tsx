import React from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { HtmlToMarkdownOptions as OptionsType } from '@/lib/html-to-markdown-logic';

export interface HtmlToMarkdownOptionsProps {
  options: OptionsType;
  onOptionsChange: (opts: OptionsType) => void;
  isFr: boolean;
}

export function HtmlToMarkdownOptions({
  options,
  onOptionsChange,
  isFr,
}: HtmlToMarkdownOptionsProps) {
  const update = (partial: Partial<OptionsType>) => {
    onOptionsChange({ ...options, ...partial });
  };

  return (
    <div className="space-y-6 pt-2">
      {/* 1. Heading Style */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
          {isFr ? 'Style des titres' : 'Heading Style'}
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => update({ headingStyle: 'atx' })}
            className={`p-3 rounded-xl border text-left transition-[border-color,background-color] cursor-pointer ${
              options.headingStyle !== 'setext'
                ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100'
                : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <div className="font-mono text-xs font-bold"># Heading (ATX)</div>
            <div className="text-[11px] text-zinc-500 mt-1">
              {isFr ? 'Préfixe dièse (#, ##, ###)' : 'Hash prefixes (#, ##, ###)'}
            </div>
          </button>
          <button
            type="button"
            onClick={() => update({ headingStyle: 'setext' })}
            className={`p-3 rounded-xl border text-left transition-[border-color,background-color] cursor-pointer ${
              options.headingStyle === 'setext'
                ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100'
                : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <div className="font-mono text-xs font-bold">Heading === (Setext)</div>
            <div className="text-[11px] text-zinc-500 mt-1">
              {isFr ? 'Soulignement (===, ---)' : 'Underlines (===, ---)'}
            </div>
          </button>
        </div>
      </div>

      {/* 2. Code Block & List Marker Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Blocs de code' : 'Code Blocks'}
          </Label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => update({ codeBlockStyle: 'fenced' })}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-mono font-medium transition-[border-color,background-color] cursor-pointer ${
                options.codeBlockStyle !== 'indented'
                  ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100'
                  : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
              }`}
            >
              ``` Fenced
            </button>
            <button
              type="button"
              onClick={() => update({ codeBlockStyle: 'indented' })}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-mono font-medium transition-[border-color,background-color] cursor-pointer ${
                options.codeBlockStyle === 'indented'
                  ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100'
                  : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
              }`}
            >
              4-spaces
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wide uppercase text-zinc-500 dark:text-zinc-400">
            {isFr ? 'Puces de liste' : 'Bullet Marker'}
          </Label>
          <div className="flex gap-2">
            {(['-', '*', '+'] as const).map((marker) => (
              <button
                key={marker}
                type="button"
                onClick={() => update({ bulletListMarker: marker })}
                className={`flex-1 py-2 rounded-xl border text-xs font-mono font-bold transition-[border-color,background-color] cursor-pointer ${
                  (options.bulletListMarker ?? '-') === marker
                    ? 'border-accent bg-accent/5 dark:bg-accent/10 text-zinc-900 dark:text-zinc-100'
                    : 'border-border/60 hover:border-border bg-base text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {marker}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. GFM Tables & Strikethrough Switches */}
      <div className="space-y-3 pt-2 border-t border-border/40">
        <div className="flex items-center justify-between p-3 rounded-xl bg-surface/50 border border-border/40">
          <div>
            <Label className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              {isFr ? 'Tableaux GitHub Flavored (GFM)' : 'GitHub Flavored (GFM) Tables'}
            </Label>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              {isFr
                ? 'Convertit les balises <table> en tableaux | Col1 | Col2 |'
                : 'Converts <table> HTML elements into Markdown pipe tables'}
            </p>
          </div>
          <Switch
            checked={options.gfmTables !== false}
            onCheckedChange={(checked) => update({ gfmTables: checked })}
          />
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-surface/50 border border-border/40">
          <div>
            <Label className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              {isFr ? 'Texte barré (Strikethrough)' : 'Strikethrough'}
            </Label>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              {isFr
                ? 'Convertit <del> et <s> en syntaxe ~~barrée~~'
                : 'Converts <del> and <s> tags into ~~strikethrough~~ syntax'}
            </p>
          </div>
          <Switch
            checked={options.strikethrough !== false}
            onCheckedChange={(checked) => update({ strikethrough: checked })}
          />
        </div>
      </div>
    </div>
  );
}
