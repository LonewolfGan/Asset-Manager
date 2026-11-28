import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Download,
  ChevronDown,
  FileText,
  FileJson,
  Copy,
  Check,
} from 'lucide-react';
import { UrlEncodeMode, UrlDetails } from '@/lib/url-logic';
import { UrlMode } from '@/hooks/use-url-encoder-workflow';
import { buildUrlComponentsJsonPayload } from '@/lib/url-export-logic';
import { toast } from 'sonner';

interface UrlCommandBarProps {
  isFr: boolean;
  mode: UrlMode;
  setMode: (mode: UrlMode) => void;
  encodeMode: UrlEncodeMode;
  setEncodeMode: (mode: UrlEncodeMode) => void;
  wordWrap?: boolean;
  setWordWrap?: (wrap: boolean) => void;
  hasOutput: boolean;
  output: string;
  hasInput: boolean;
  onClear: () => void;
  hasParams: boolean;
  urlInspection: UrlDetails;
  onDownload: (content: string, filename: string, mimeType: string) => void;
  copiedLabel: string;
}

export const UrlCommandBar: React.FC<UrlCommandBarProps> = ({
  isFr,
  mode,
  setMode,
  encodeMode,
  setEncodeMode,
  hasOutput,
  output,
  hasParams,
  urlInspection,
  onDownload,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      toast.success(isFr ? 'Résultat URL copié' : 'URL result copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(isFr ? 'Échec de la copie' : 'Failed to copy');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-white/10">
      {/* Gauche : Bascule d'onglets Encoder / Décoder & Options d'encodage */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {/* Bascule Principale : Encoder / Décoder */}
        <div className="flex items-center p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-800/40">
          <button
            type="button"
            onClick={() => setMode('encode')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md font-medium transition-colors cursor-pointer ${
              mode === 'encode'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <span>{isFr ? 'Encoder' : 'Encode'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('decode')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md font-medium transition-colors cursor-pointer ${
              mode === 'decode'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <span>{isFr ? 'Décoder' : 'Decode'}</span>
          </button>
        </div>

        {/* Sélecteur de type d'encodage (quand le mode est 'encode') */}
        {mode === 'encode' && (
          <div className="flex items-center p-0.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-800/40">
            {(
              [
                { id: 'component', label: isFr ? 'Composant' : 'Component' },
                { id: 'full', label: isFr ? 'URL Entière' : 'Full URL' },
                { id: 'form', label: isFr ? 'Formulaire (+)' : 'Form (+)' },
              ] as Array<{ id: UrlEncodeMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEncodeMode(opt.id)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                  encodeMode === opt.id
                    ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100 font-semibold shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Droite : Dock unifié (Copier + Télécharger) */}
      <div className="h-8.5 sm:h-9 flex w-full sm:w-auto items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 overflow-hidden">
        {/* Bouton Copier */}
        <button
          type="button"
          disabled={!hasOutput}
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

        {/* Bouton Télécharger (Orange signature, STRICTEMENT sans extension dans le label du trigger) */}
        {hasParams ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild disabled={!hasOutput}>
              <button
                type="button"
                disabled={!hasOutput}
                className="flex flex-1 sm:flex-initial items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 active:scale-[0.98] transition-opacity cursor-pointer outline-none disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5 text-white" />
                <span>{isFr ? 'Télécharger' : 'Download'}</span>
                <ChevronDown className="w-3 h-3 text-white/80" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
            >
              <DropdownMenuItem
                onClick={() =>
                  onDownload(
                    output,
                    isFr ? 'url-resultat.txt' : 'url-result.txt',
                    'text/plain'
                  )
                }
                className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <FileText className="w-4 h-4 mr-2 text-zinc-400" />
                <span>{isFr ? 'Résultat texte (.txt)' : 'Text result (.txt)'}</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() =>
                  onDownload(
                    buildUrlComponentsJsonPayload(urlInspection),
                    'url-components.json',
                    'application/json'
                  )
                }
                className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <FileJson className="w-4 h-4 mr-2 text-zinc-400" />
                <span>
                  {isFr ? 'Paramètres JSON (.json)' : 'JSON parameters (.json)'}
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <button
            type="button"
            disabled={!hasOutput}
            onClick={() =>
              onDownload(
                output,
                isFr ? 'url-resultat.txt' : 'url-result.txt',
                'text/plain'
              )
            }
            className="flex flex-1 sm:flex-initial items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 active:scale-[0.98] transition-opacity cursor-pointer outline-none disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5 text-white" />
            <span>{isFr ? 'Télécharger' : 'Download'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
