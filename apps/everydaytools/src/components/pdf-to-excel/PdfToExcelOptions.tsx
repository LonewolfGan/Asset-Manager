import React from 'react';
import { Table, Grid, FileSpreadsheet, Layers, Info } from 'lucide-react';

export interface PdfToExcelOptionsProps {
  isFr: boolean;
  file?: File | null;
  stagedFile?: File | null;
}

export function PdfToExcelOptionsComponent({
  isFr,
  file,
  stagedFile,
}: PdfToExcelOptionsProps) {
  const activeFile = file ?? stagedFile;
  return (
    <div className="w-full space-y-4">
      {/* Surface 1: Sculpted Masterpiece Configuration Panel */}
      <div className="bg-surface border border-border/60 rounded-xl p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
              <Table className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-foreground tracking-tight">
                {isFr ? 'Restitution Tabulaire Haute Fidélité' : 'High-Fidelity Table Extraction'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {isFr
                  ? 'Reconstruction vectorielle avec détection intelligente des cellules'
                  : 'Vector reconstruction with intelligent cell boundary detection'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border/30">
            OpenXML Excel
          </span>
        </div>

        {/* Feature Grid: Semantic Table Reconstruction Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <Grid className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Grilles & Bordures Explicites' : 'Grids & Explicit Borders'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Détection des tableaux avec ou sans quadrillage'
                  : 'Detection of bordered and borderless tables'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <FileSpreadsheet className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Typage Dynamique & Formules' : 'Dynamic Typing & Formats'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Nombres, devises, pourcentages et comptabilité'
                  : 'Numbers, currencies, percentages, and accounting'}
              </p>
            </div>
          </div>
        </div>

        {/* Staged Document Info Banner */}
        {activeFile && (
          <div className="flex items-center gap-2 pt-2 text-[11px] text-muted-foreground border-t border-border/30">
            <Info className="w-3.5 h-3.5 shrink-0 text-emerald-500/80" />
            <span className="truncate">
              {isFr
                ? `Prêt pour la conversion tabulaire : ${activeFile.name}`
                : `Ready for spreadsheet conversion: ${activeFile.name}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
