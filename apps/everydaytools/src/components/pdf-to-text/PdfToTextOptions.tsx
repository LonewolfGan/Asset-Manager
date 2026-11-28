import React from 'react';
import { FileText, Columns, ScanText, Info } from 'lucide-react';

export interface PdfToTextOptionsProps {
  isFr: boolean;
  file?: File | null;
  stagedFile?: File | null;
}

export function PdfToTextOptionsComponent({
  isFr,
  file,
  stagedFile,
}: PdfToTextOptionsProps) {
  const activeFile = file ?? stagedFile;

  return (
    <div className="w-full space-y-4">
      {/* Surface 1: Sculpted Masterpiece Configuration Panel */}
      <div className="bg-surface border border-border/60 rounded-xl p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-500/10 border border-zinc-500/20 flex items-center justify-center text-zinc-500">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-foreground tracking-tight">
                {isFr ? 'Extraction Sémantique du Texte Brut' : 'Semantic Plain Text Extraction'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {isFr
                  ? 'Préservation du flux de lecture naturel et dé-césure automatique'
                  : 'Natural reading order preservation with automated de-hyphenation'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border/30">
            TXT · UTF-8
          </span>
        </div>

        {/* Feature Grid: Semantic Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <Columns className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Détection Multi-Colonnes' : 'Multi-Column Detection'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Tri intelligent des blocs pour respecter l’ordre des articles et colonnes'
                  : 'Smart block reordering respecting article columns and reading flow'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <ScanText className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Fallback OCR Intégré' : 'Integrated OCR Fallback'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Reconnaissance optique automatique des pages scannées ou peu textuelles'
                  : 'Automated optical character recognition for scanned or sparse pages'}
              </p>
            </div>
          </div>
        </div>

        {/* Staged Document Info Banner */}
        {activeFile && (
          <div className="flex items-center gap-2 pt-2 text-[11px] text-muted-foreground border-t border-border/30">
            <Info className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
            <span className="truncate">
              {isFr
                ? `Prêt pour l'extraction de texte : ${activeFile.name}`
                : `Ready for text extraction: ${activeFile.name}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
