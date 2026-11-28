import React from 'react';
import { FileCheck, FileText, Info, Sparkles } from 'lucide-react';
import { formatFileSize, type PdfToWordExecuteOptions } from '@/lib/pdf-to-word-logic';

export interface PdfToWordOptionsProps {
  options?: PdfToWordExecuteOptions;
  onChange?: (options: PdfToWordExecuteOptions) => void;
  isFr: boolean;
  file?: File | null;
}

export function PdfToWordOptionsComponent({
  isFr,
  file,
}: PdfToWordOptionsProps) {
  return (
    <div className="w-full space-y-4">
      {/* 1. Carte informative de restitution sémantique */}
      <div className="p-4 rounded-xl border border-border/60 bg-base flex items-start gap-3 transition-colors">
        <FileText className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {isFr
              ? 'Restitution sémantique & flux de document 100% éditable'
              : 'Semantic Restoration & 100% Editable Document Flow'}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {isFr
              ? 'Le texte de votre document PDF est extrait et reconstruit en paragraphes fluides avec préservation des styles typographiques, des tableaux structurés et des alignements originaux.'
              : 'Text from your PDF document is extracted and reconstructed as fluid paragraphs with typography preservation, structured tables, and original alignment.'}
          </p>
        </div>
      </div>

      {/* 2. Métriques du document source */}
      {file && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Format détecté' : 'Detected Format'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5 truncate">
              <FileCheck className="w-3.5 h-3.5 text-accent shrink-0" />
              <span className="truncate">{file.name}</span>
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
              {isFr ? 'Rendu sémantique' : 'Semantic Rendering'}
            </div>
            <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {isFr ? 'OpenXML éditable' : 'Editable OpenXML'}
            </div>
          </div>
        </div>
      )}

      {/* 3. Note de compatibilité universelle */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-accent/5 border border-accent/20 text-[11px] text-zinc-600 dark:text-zinc-400">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <span>
          {isFr
            ? 'Document généré au format standard Microsoft Word (.docx), entièrement compatible avec Microsoft 365, Google Docs, Apple Pages et LibreOffice.'
            : 'Document generated in standard Microsoft Word format (.docx), fully compatible with Microsoft 365, Google Docs, Apple Pages, and LibreOffice.'}
        </span>
      </div>
    </div>
  );
}
