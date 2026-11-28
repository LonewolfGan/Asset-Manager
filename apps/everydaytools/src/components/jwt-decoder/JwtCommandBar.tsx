import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Copy,
  Check,
  Download,
  ChevronDown,
  FileJson,
  FileCode2,
  Layers,
  FileText,
} from 'lucide-react';
import { DecodedJwt } from '@/lib/jwt-logic';
import { JwtExportMode } from '@/lib/jwt-export-logic';
import { toast } from 'sonner';

interface JwtCommandBarProps {
  isFr: boolean;
  hasToken: boolean;
  tokenInput: string;
  decoded: DecodedJwt;
  onDownload: (mode: JwtExportMode | 'token') => void;
  copiedLabel?: string;
}

export const JwtCommandBar: React.FC<JwtCommandBarProps> = ({
  isFr,
  hasToken,
  tokenInput,
  decoded,
  onDownload,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(label);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error(isFr ? 'Échec de la copie' : 'Failed to copy');
    }
  };

  const fullJson =
    hasToken && decoded.valid
      ? JSON.stringify(
          { header: decoded.header, payload: decoded.payload },
          null,
          2
        )
      : '';
  const headerJson =
    hasToken && decoded.valid ? JSON.stringify(decoded.header, null, 2) : '';
  const payloadJson =
    hasToken && decoded.valid ? JSON.stringify(decoded.payload, null, 2) : '';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-white/10">
      {/* Gauche : Statut du Jeton */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {hasToken ? (
          decoded.valid ? (
            <div className="flex items-center gap-2 text-xs font-mono">
              {decoded.isExpired ? (
                <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-rose-500 inline-block animate-pulse" />
                  <span>
                    {isFr ? 'Expiré' : 'Expired'} ({decoded.timeRemaining})
                  </span>
                </span>
              ) : decoded.expDate ? (
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                  <span>
                    {isFr ? 'Actif' : 'Active'} ({decoded.timeRemaining}{' '}
                    {isFr ? 'restants' : 'remaining'})
                  </span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 inline-block" />
                  <span>
                    {isFr ? 'Sans expiration (exp)' : 'No expiration (exp)'}
                  </span>
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-rose-500 font-mono">
              {isFr ? 'Format de jeton invalide' : 'Invalid token format'}
            </span>
          )
        ) : (
          <span className="text-xs text-zinc-400 font-mono">
            {isFr ? 'En attente de jeton...' : 'Waiting for token...'}
          </span>
        )}
      </div>

      {/* Droite : Dock unifié (Copier + Télécharger) s'étirant en pleine largeur sur mobile */}
      <div className="h-8.5 sm:h-9 flex w-full sm:w-auto items-stretch rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/40 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 shrink-0 overflow-hidden">
        {/* Menu Copier centralisé */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={!hasToken || !decoded.valid}>
            <button
              type="button"
              disabled={!hasToken || !decoded.valid}
              className="flex flex-1 sm:flex-initial items-center justify-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/80 active:bg-zinc-200/70 dark:active:bg-zinc-800 transition-colors cursor-pointer outline-none disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copiedKey ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-zinc-500" />
              )}
              <span>{isFr ? 'Copier' : 'Copy'}</span>
              <ChevronDown className="w-3 h-3 text-zinc-400 opacity-80" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
          >
            <DropdownMenuItem
              onClick={() =>
                handleCopy(
                  fullJson,
                  'copy-full',
                  isFr ? 'JSON complet copié' : 'Full JSON copied'
                )
              }
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <FileJson className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'JSON complet' : 'Full JSON'}</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                handleCopy(
                  payloadJson,
                  'copy-payload',
                  isFr ? 'Payload copié' : 'Payload copied'
                )
              }
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Layers className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'Payload seul' : 'Payload only'}</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                handleCopy(
                  headerJson,
                  'copy-header',
                  isFr ? 'En-tête copié' : 'Header copied'
                )
              }
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <FileText className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'En-tête seul' : 'Header only'}</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-800" />

            <DropdownMenuItem
              onClick={() =>
                handleCopy(
                  tokenInput,
                  'copy-token',
                  isFr ? 'Jeton source copié' : 'Source token copied'
                )
              }
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <FileCode2 className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'Jeton source' : 'Source token'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Menu Télécharger (Signature orange avec var(--accent)) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={!decoded.valid}>
            <button
              type="button"
              disabled={!decoded.valid}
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
              onClick={() => onDownload('full')}
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <FileJson className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'JSON complet (.json)' : 'Full JSON (.json)'}</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => onDownload('payload')}
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <FileJson className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'Payload seul (.json)' : 'Payload only (.json)'}</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => onDownload('header')}
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <FileJson className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'En-tête seul (.json)' : 'Header only (.json)'}</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-800" />

            <DropdownMenuItem
              onClick={() => onDownload('token')}
              className="text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <FileCode2 className="w-4 h-4 mr-2 text-zinc-400" />
              <span>{isFr ? 'Jeton nettoyé (.jwt)' : 'Cleaned token (.jwt)'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
