import React from 'react';
import { Hash, QrCode } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';

export interface PasswordHandoffShortcutsProps {
  isFr: boolean;
  onSendToHash: () => void;
  onSendToQr: () => void;
}

export const PasswordHandoffShortcuts: React.FC<PasswordHandoffShortcutsProps> = ({
  isFr,
  onSendToHash,
  onSendToQr,
}) => {
  return (
    <div className="flex items-center justify-center gap-3 -mt-6">
      <ActionTooltip label={isFr ? 'Calculer le hash (SHA-256, MD5...)' : 'Calculate hash (SHA-256, MD5...)'}>
        <button
          type="button"
          onClick={onSendToHash}
          className="h-8 px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-white/10 transition-colors duration-150 cursor-pointer"
        >
          <Hash className="w-3.5 h-3.5 text-[var(--accent,#f97316)]" />
          <span>{isFr ? 'Hacher ce mot de passe' : 'Hash this password'}</span>
        </button>
      </ActionTooltip>

      <ActionTooltip label={isFr ? 'Créer un QR code scannable' : 'Generate scannable QR code'}>
        <button
          type="button"
          onClick={onSendToQr}
          className="h-8 px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-white/10 transition-colors duration-150 cursor-pointer"
        >
          <QrCode className="w-3.5 h-3.5 text-[var(--accent,#f97316)]" />
          <span>{isFr ? 'Créer un QR code' : 'Create QR code'}</span>
        </button>
      </ActionTooltip>
    </div>
  );
};
