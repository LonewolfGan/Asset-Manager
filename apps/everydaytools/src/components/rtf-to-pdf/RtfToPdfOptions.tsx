import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ShieldCheck, FileCheck, Info } from 'lucide-react';
import { formatFileSize, type RtfToPdfOptions } from '@/lib/rtf-to-pdf-logic';

export interface RtfToPdfOptionsProps {
  options: RtfToPdfOptions;
  onChange: (options: RtfToPdfOptions) => void;
  isFr: boolean;
  file?: File | null;
}

export function RtfToPdfOptionsComponent({
  options,
  onChange,
  isFr,
  file,
}: RtfToPdfOptionsProps) {
  const update = (partial: Partial<RtfToPdfOptions>) => {
    onChange({ ...options, ...partial });
  };

  return (
    <div className="w-full space-y-4">
      {/* 1. Spécification PDF/A Archivage Légal ISO 19005-2 */}
      <div className="p-4 rounded-xl border border-border/60 bg-base flex items-center justify-between gap-4 transition-colors">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <Label
              htmlFor="pdfa-toggle"
              className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 cursor-pointer"
            >
              {isFr
                ? 'Conformité PDF/A-2b (Archivage long terme)'
                : 'PDF/A-2b Compliance (Long-term archiving)'}
            </Label>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {isFr
              ? 'Intègre les polices et métadonnées normalisées ISO 19005-2 pour la conservation légale.'
              : 'Embeds fonts and standardized ISO 19005-2 metadata for long-term preservation.'}
          </p>
        </div>
        <Switch
          id="pdfa-toggle"
          checked={options.pdfa === true}
          onCheckedChange={(checked) => update({ pdfa: checked })}
          aria-label={
            isFr
              ? 'Activer la conformité PDF/A-2b'
              : 'Enable PDF/A-2b compliance'
          }
        />
      </div>

      {/* 2. Métriques du document RTF source */}
      {file && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Format détecté' : 'Detected Format'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-accent" />
              Rich Text Format (.rtf)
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

      {/* 3. Note d'information de fidélité */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-accent/5 border border-accent/20 text-[11px] text-zinc-600 dark:text-zinc-400">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <span>
          {isFr
            ? 'Le document PDF produit conserve rigoureusement la mise en page, les polices de caractères, les tableaux et les images vectorielles du fichier RTF d’origine.'
            : 'The generated PDF document strictly preserves layouts, typography, tables, and embedded graphics from the original RTF file.'}
        </span>
      </div>
    </div>
  );
}
