import React from 'react';
import { toast } from 'sonner';
import { WrapButton } from '@/components/ui/wrap-button';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';

export interface JsonSourcePanelProps {
  rawInput: string;
  onRawInputChange: (val: string) => void;
  wordWrap: boolean;
  onToggleWordWrap: (next: boolean) => void;
  rawBytes: number;
  isFr: boolean;
  hideHeader?: boolean;
  errorLine?: number;
}

export function JsonSourcePanel({
  rawInput,
  onRawInputChange,
  wordWrap,
  onToggleWordWrap,
  rawBytes,
  isFr,
  hideHeader = false,
  errorLine,
}: JsonSourcePanelProps) {
  const lineCount = rawInput ? rawInput.split('\n').length : 0;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      {/* En-tête sobre du volet gauche (si non géré par StudioWorkbenchSplit) */}
      {!hideHeader && (
        <div className="h-10 px-4 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {isFr ? 'Entrée' : 'Input'}
            </span>
            {rawInput && (
              <span className="text-[11px] font-mono text-zinc-400">
                ({lineCount} {isFr ? 'lignes' : 'lines'} · {rawBytes} {isFr ? 'octets' : 'bytes'})
              </span>
            )}
          </div>
          <div className="flex items-center">
            <WrapButton
              wrapped={wordWrap}
              onToggle={(next) => {
                onToggleWordWrap(next);
                toast.info(
                  next
                    ? isFr
                      ? 'Retour à la ligne activé'
                      : 'Line wrap enabled'
                    : isFr
                      ? 'Retour à la ligne désactivé'
                      : 'Line wrap disabled'
                );
              }}
              label={isFr ? 'Retour à la ligne' : 'Line wrap'}
              size="sm"
            />
          </div>
        </div>
      )}

      {/* Éditeur de code natif via CodeMirror 6 */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <StudioCodeEditor
          value={rawInput}
          onChange={onRawInputChange}
          language="json"
          wordWrap={wordWrap}
          errorLine={errorLine}
          placeholder={
            isFr
              ? 'Collez votre JSON ici ou glissez-déposez un fichier .json...'
              : 'Paste your JSON here or drag and drop a .json file...'
          }
        />
      </div>
    </div>
  );
}
