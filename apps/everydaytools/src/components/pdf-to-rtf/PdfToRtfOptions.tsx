import { FileCheck, Info, FileText } from 'lucide-react';
import { formatFileSize, type PdfToRtfOptions } from '@/lib/pdf-to-rtf-logic';

export interface PdfToRtfOptionsProps {
  options: PdfToRtfOptions;
  onChange: (options: PdfToRtfOptions) => void;
  isFr: boolean;
  file?: File | null;
}

export function PdfToRtfOptionsComponent({
  isFr,
  file,
}: PdfToRtfOptionsProps) {
  return (
    <div className="w-full space-y-4">
      {/* 1. Carte informative de restitution sémantique */}
      <div className="p-4 rounded-xl border border-border/60 bg-base flex items-start gap-3 transition-colors">
        <FileText className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {isFr
              ? 'Reconstitution sémantique Rich Text Format (RTF)'
              : 'Semantic Rich Text Format (RTF) Reconstruction'}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {isFr
              ? 'Le texte, les paragraphes continus, polices, tableaux et images vectorielles de votre PDF sont analysés et reconstitués en document modifiable au standard Microsoft RTF 1.9.1.'
              : 'Text streams, continuous paragraphs, typography, tables, and embedded graphics from your PDF are analyzed and restructured into editable Rich Text Format (RTF 1.9.1) documents.'}
          </p>
        </div>
      </div>

      {/* 2. Métriques du document PDF source */}
      {file && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Format détecté' : 'Detected Format'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-accent" />
              Document PDF (.pdf)
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Taille du fichier' : 'File Size'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {formatFileSize(file.size)}
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border/60 bg-base col-span-2 sm:col-span-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Fidélité de rendu' : 'Rendering Fidelity'}
            </div>
            <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {isFr ? 'Haute Fidélité' : 'High Fidelity'}
            </div>
          </div>
        </div>
      )}

      {/* 3. Note d'information de compatibilité universelle */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-accent/5 border border-accent/20 text-[11px] text-zinc-600 dark:text-zinc-400">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <span>
          {isFr
            ? 'Compatible avec l’ensemble des traitements de texte modernes (Microsoft Word, WordPad, Apple Pages, Google Docs).'
            : 'Compatible with all modern word processors (Microsoft Word, WordPad, Apple Pages, Google Docs).'}
        </span>
      </div>
    </div>
  );
}
