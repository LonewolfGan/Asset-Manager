import React, { useState } from 'react';
import { Settings2, ChevronDown, Download, Copy, Check } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { toast } from 'sonner';
import type { Mode } from '@/hooks/use-base64-state';
import type { ChunkSize, DetectedBase64Binary } from '@/lib/base64-logic';

export interface Base64TopBarProps {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  urlSafe: boolean;
  onUrlSafeChange: (val: boolean) => void;
  stripPadding: boolean;
  onStripPaddingChange: (val: boolean) => void;
  dataUriPrefix: boolean;
  onDataUriPrefixChange: (val: boolean) => void;
  chunkSize: ChunkSize;
  onChunkSizeChange: (val: ChunkSize) => void;
  hasContent: boolean;
  onClear: () => void;
  output: string;
  onDownload: () => void;
  detectedBinary: DetectedBase64Binary | null;
  isFr: boolean;
}

export function Base64TopBar({
  mode,
  onModeChange,
  urlSafe,
  onUrlSafeChange,
  stripPadding,
  onStripPaddingChange,
  dataUriPrefix,
  onDataUriPrefixChange,
  chunkSize,
  onChunkSizeChange,
  detectedBinary,
  output,
  onDownload,
  isFr,
}: Base64TopBarProps) {
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      toast.success(isFr ? 'Résultat Base64 copié' : 'Base64 result copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(isFr ? 'Échec de la copie' : 'Failed to copy');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-white/10">
      {/* Groupe 1 : Sélecteur de Mode (Encoder / Décoder) + Menu Options */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-800/40">
          <button
            type="button"
            onClick={() => onModeChange('encode')}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors cursor-pointer ${
              mode === 'encode'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {isFr ? 'Encoder (Texte → Base64)' : 'Encode (Text → Base64)'}
          </button>
          <button
            type="button"
            onClick={() => onModeChange('decode')}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors cursor-pointer ${
              mode === 'decode'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {isFr ? 'Décoder (Base64 → Texte)' : 'Decode (Base64 → Text)'}
          </button>
        </div>

        {/* Menu Options d'encodage via shadcn Popover */}
        <Popover open={showOptionsMenu} onOpenChange={setShowOptionsMenu}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                urlSafe || stripPadding || dataUriPrefix || chunkSize > 0
                  ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-100/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold'
                  : 'border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>{isFr ? 'Options' : 'Options'}</span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showOptionsMenu ? 'rotate-180' : ''}`} />
            </button>
          </PopoverTrigger>

          <PopoverContent align="start" className="w-72 p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 shadow-xl space-y-1">
            <div className="px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              {isFr ? 'Paramètres RFC 4648' : 'RFC 4648 Settings'}
            </div>

            <label className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => onUrlSafeChange(e.target.checked)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <div className="flex flex-col text-left">
                <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  URL-Safe (RFC 4648 §5)
                </span>
                <span className="text-[11px] text-zinc-500">
                  {isFr ? 'Remplace + par - et / par _ (idéal pour JWT & URLs)' : 'Replaces + with - and / with _ (ideal for JWT & URLs)'}
                </span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={stripPadding}
                onChange={(e) => onStripPaddingChange(e.target.checked)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <div className="flex flex-col text-left">
                <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {isFr ? 'Supprimer le remplissage (=)' : 'Strip padding (=)'}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {isFr ? 'Élimine les caractères de padding en fin de chaîne' : 'Removes trailing padding characters'}
                </span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={dataUriPrefix}
                onChange={(e) => onDataUriPrefixChange(e.target.checked)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <div className="flex flex-col text-left">
                <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {isFr ? 'Préfixe Data URI' : 'Data URI prefix'}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {isFr ? 'Ajoute data:text/plain;charset=utf-8;base64,' : 'Adds data:text/plain;charset=utf-8;base64,'}
                </span>
              </div>
            </label>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <span className="px-2 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                {isFr ? 'Découpage par ligne' : 'Line chunking'}
              </span>
              <div className="flex items-center p-0.5 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-800/40">
                {[
                  { size: 0, label: isFr ? 'Continu' : 'Continuous' },
                  { size: 64, label: '64 (PEM)' },
                  { size: 76, label: '76 (MIME)' },
                ].map(({ size, label }) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onChunkSizeChange(size as ChunkSize)}
                    className={`flex-1 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer text-center ${
                      chunkSize === size
                        ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Groupe 2 : Dock unifié (Copier + Télécharger) */}
      <div className="h-8.5 sm:h-9 flex w-full sm:w-auto items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 overflow-hidden">
        {/* Bouton Copier */}
        <button
          type="button"
          disabled={!output}
          onClick={handleCopy}
          className="flex flex-1 sm:flex-initial items-center justify-center gap-1.5 px-3.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/80 active:bg-zinc-200/70 dark:active:bg-zinc-800 transition-colors cursor-pointer outline-none disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-zinc-500" />
          )}
          <span>{copied ? (isFr ? 'Copié !' : 'Copied!') : (isFr ? 'Copier' : 'Copy')}</span>
        </button>

        {/* Bouton Télécharger */}
        <button
          type="button"
          disabled={!output && !(mode === 'decode' && detectedBinary?.dataUrl)}
          onClick={onDownload}
          className="flex flex-1 sm:flex-initial items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 active:scale-[0.98] transition-opacity cursor-pointer outline-none disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <Download className="w-3.5 h-3.5 text-white" />
          <span>
            {mode === 'decode' && detectedBinary?.dataUrl
              ? (isFr ? `Télécharger (${detectedBinary.extension.toUpperCase()})` : `Download (${detectedBinary.extension.toUpperCase()})`)
              : (isFr ? 'Télécharger' : 'Download')}
          </span>
        </button>
      </div>
    </div>
  );
}
