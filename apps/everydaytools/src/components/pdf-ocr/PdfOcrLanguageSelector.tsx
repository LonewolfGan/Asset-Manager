import React from 'react';
import { Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SupportedLanguage } from '@/lib/pdf-ocr-logic';

interface PdfOcrLanguageSelectorProps {
  lang: string;
  onLangChange: (lang: string) => void;
  disabled?: boolean;
  supportedLanguages: SupportedLanguage[];
  ariaLabel?: string;
}

export function PdfOcrLanguageSelector({
  lang,
  onLangChange,
  disabled = false,
  supportedLanguages,
  ariaLabel = 'Langue du document',
}: PdfOcrLanguageSelectorProps) {
  return (
    <div className="flex items-center justify-center pt-1 pb-2">
      <Select value={lang} onValueChange={onLangChange} disabled={disabled}>
        <SelectTrigger
          aria-label={ariaLabel}
          className="h-10 min-w-[210px] w-auto pl-3 pr-3.5 gap-2 rounded-full text-xs font-medium bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.07] dark:hover:bg-white/[0.09] text-zinc-700 dark:text-zinc-300 border border-black/[0.08] dark:border-white/10 hover:border-black/15 dark:hover:border-white/20 transition-colors cursor-pointer focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600 shadow-none disabled:opacity-50 disabled:pointer-events-none"
        >
          <div className="flex items-center gap-2 overflow-hidden mr-1">
            <Globe size={13} className="shrink-0 text-zinc-400 dark:text-zinc-500" />
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent align="center" className="rounded-xl border border-black/[0.08] dark:border-white/10 shadow-lg bg-white dark:bg-zinc-900">
          {supportedLanguages.map((l) => (
            <SelectItem key={l.code} value={l.code} className="text-xs cursor-pointer py-1.5 text-zinc-800 dark:text-zinc-200">
              {l.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
