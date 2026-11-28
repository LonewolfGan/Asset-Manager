import React from 'react';
import { Table } from 'lucide-react';
import { CopyButton } from '@/components/ui/copy-button';

export interface ExcelToCsvResultActionsProps {
  csvText: string;
  onOpenPreview: () => void;
  onOpenNextAction: () => void;
  isFr: boolean;
}

export function ExcelToCsvResultActions({
  csvText,
  onOpenPreview,
  onOpenNextAction,
  isFr,
}: ExcelToCsvResultActionsProps) {
  const btnClass =
    'h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-colors duration-150 flex items-center gap-2.5 shadow-sm cursor-pointer';

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <CopyButton
        text={csvText}
        label={isFr ? 'Copier le CSV' : 'Copy CSV'}
        copiedLabel={isFr ? 'Copié !' : 'Copied!'}
        variant="pill"
        className="h-12 px-6 text-sm font-sans"
      />

      <button type="button" onClick={onOpenPreview} className={btnClass}>
        <Table size={16} strokeWidth={2.2} />
        <span>{isFr ? 'Aperçu des données' : 'Preview data'}</span>
      </button>

      <button type="button" onClick={onOpenNextAction} className={btnClass}>
        <span>{isFr ? 'Actions suivantes' : 'Next actions'}</span>
      </button>
    </div>
  );
}
