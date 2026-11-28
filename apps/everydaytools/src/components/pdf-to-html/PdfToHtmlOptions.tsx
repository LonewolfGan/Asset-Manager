import React from 'react';
import { Code2, Globe, FileCode, Info } from 'lucide-react';

export interface PdfToHtmlOptionsProps {
  isFr: boolean;
  file?: File | null;
  stagedFile?: File | null;
}

export function PdfToHtmlOptionsComponent({
  isFr,
  file,
  stagedFile,
}: PdfToHtmlOptionsProps) {
  const activeFile = file ?? stagedFile;

  return (
    <div className="w-full space-y-4">
      {/* Surface 1: Sculpted Masterpiece Configuration Panel */}
      <div className="bg-surface border border-border/60 rounded-xl p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-foreground tracking-tight">
                {isFr ? 'Rendu Vectoriel SVG Haute Fidélité' : 'High-Fidelity Vector SVG Container'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {isFr
                  ? 'Génération HTML5 autonome avec courbes vectorielles et texte net'
                  : 'Self-contained HTML5 output with crisp vector curves and text'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border/30">
            HTML5 Standalone
          </span>
        </div>

        {/* Feature Grid: Semantic HTML5 Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <FileCode className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Texte Sélectionnable & Indexable' : 'Selectable & Searchable Text'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Recherche native dans le navigateur (Ctrl+F) et copie intégrale'
                  : 'Native browser search (Ctrl+F) and full copy-paste support'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/30 border border-border/40">
            <Globe className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">
                {isFr ? 'Design 100% Responsive' : '100% Responsive Design'}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {isFr
                  ? 'Affichage adaptatif sur mobile, tablette et écrans 4K'
                  : 'Adaptive layout across mobile, tablet, and 4K displays'}
              </p>
            </div>
          </div>
        </div>

        {/* Staged Document Info Banner */}
        {activeFile && (
          <div className="flex items-center gap-2 pt-2 text-[11px] text-muted-foreground border-t border-border/30">
            <Info className="w-3.5 h-3.5 shrink-0 text-orange-500/80" />
            <span className="truncate">
              {isFr
                ? `Prêt pour l'exportation HTML5 : ${activeFile.name}`
                : `Ready for HTML5 webpage export: ${activeFile.name}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
