import React from 'react';
import { FileText, Table, List, Info } from 'lucide-react';

export interface PdfToMarkdownOptionsProps {
  isFr: boolean;
  file?: File | null;
  stagedFile?: File | null;
}

export function PdfToMarkdownOptionsComponent({
  isFr,
  file,
  stagedFile,
}: PdfToMarkdownOptionsProps) {
  const activeFile = file ?? stagedFile;

  return (
    <div className="w-full space-y-4">
      {/* Surface 1: Sculpted Masterpiece Configuration Panel */}
      <div className="bg-surface border border-border/60 rounded-xl p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-500">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-foreground tracking-tight">
                {isFr ? 'Conversion Structurelle GFM' : 'Structural GFM Conversion'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {isFr
                  ? 'Détection intelligente des titres, listes et grilles de tableaux'
                  : 'Smart detection of headings, lists, and tabular data grids'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border/30">
            MD · CommonMark
          </span>
        </div>

        {/* Feature Grid: Structural Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <Table className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Tableaux de Données Fidèles' : 'Accurate Markdown Tables'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Reconstruction automatique des bordures et alignements en syntaxe GFM'
                  : 'Automatic cell border and alignment reconstruction in GFM syntax'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <List className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Titres & Listes Hiérarchiques' : 'Headings & Nested Lists'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Préservation des niveaux #, ## et des puces ordonnées sans décalage'
                  : 'Strict preservation of #, ## levels and bullet lists without drift'}
              </p>
            </div>
          </div>
        </div>

        {/* Staged Document Info Banner */}
        {activeFile && (
          <div className="flex items-center gap-2 pt-2 text-[11px] text-muted-foreground border-t border-border/30">
            <Info className="w-3.5 h-3.5 shrink-0 text-sky-400" />
            <span className="truncate">
              {isFr
                ? `Prêt pour l'exportation Markdown : ${activeFile.name}`
                : `Ready for Markdown export: ${activeFile.name}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
