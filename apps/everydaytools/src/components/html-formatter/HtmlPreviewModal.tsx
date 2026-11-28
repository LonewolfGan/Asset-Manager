import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Monitor,
  Tablet,
  Smartphone,
  X,
} from 'lucide-react';

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

interface HtmlPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  html: string;
  isFr?: boolean;
}

export function HtmlPreviewModal({
  isOpen,
  onClose,
  html,
  isFr = true,
}: HtmlPreviewModalProps) {
  const [device, setDevice] = useState<PreviewDevice>('desktop');

  const deviceWidthClasses: Record<PreviewDevice, string> = {
    desktop: 'w-full h-full rounded-none md:rounded-lg shadow-sm',
    tablet: 'w-full max-w-[768px] h-full max-h-[820px] rounded-xl shadow-2xl ring-1 ring-white/10',
    mobile: 'w-full max-w-[375px] h-full max-h-[720px] rounded-2xl shadow-2xl ring-1 ring-white/10',
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        bare={true}
        className="fixed !inset-0 !left-0 !top-0 !translate-x-0 !translate-y-0 w-screen h-screen max-w-none max-h-none flex flex-col overflow-hidden bg-zinc-950 p-0 border-0 rounded-none"
      >
        {/* Barre de contrôle supérieure épurée avec même couleur de fond que le canevas (bg-zinc-950) */}
        <DialogHeader className="h-12 px-3 sm:px-4 border-b border-white/10 bg-zinc-950 flex flex-row items-center justify-between shrink-0 space-y-0">
          <DialogTitle className="sr-only">
            {isFr ? 'Aperçu HTML' : 'HTML Preview'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {isFr
              ? 'Visualisation de la page HTML'
              : 'HTML webpage visualization'}
          </DialogDescription>

          {/* Sélecteur d'appareil sobre (sans tooltips) */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg border border-white/10 bg-zinc-800/80 shadow-2xs">
            {[
              { id: 'desktop' as const, icon: Monitor, label: isFr ? 'PC' : 'Desktop' },
              { id: 'tablet' as const, icon: Tablet, label: isFr ? 'Tablette' : 'Tablet' },
              { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = device === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-device={item.id}
                  onClick={() => setDevice(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-md transition-colors cursor-pointer active:scale-[0.98] ${
                    isActive
                      ? 'bg-zinc-700 text-white font-semibold shadow-2xs'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Bouton Fermer */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="modal-close-button"
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-white/10 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer active:scale-95 shadow-2xs"
            >
              <X className="w-3.5 h-3.5" />
              <span>{isFr ? 'Fermer' : 'Close'}</span>
            </button>
          </div>
        </DialogHeader>

        {/* Canevas plein écran avec motif de grille à points (dot grid) */}
        <div className="flex-1 min-h-0 bg-zinc-950 p-2 sm:p-4 md:p-6 flex items-center justify-center overflow-auto relative">
          {/* Grille à points (Dot Matrix Pattern) */}
          <div
            data-testid="preview-dot-grid"
            className="absolute inset-0 pointer-events-none text-zinc-700/60 dark:text-zinc-700/60"
            style={{
              backgroundImage: 'radial-gradient(circle, currentColor 1.2px, transparent 1.2px)',
              backgroundSize: '24px 24px',
            }}
          />

          <div
            data-testid="preview-frame-container"
            className={`relative z-10 border border-white/15 bg-white overflow-hidden transition-[max-width,max-height] duration-200 flex flex-col ${deviceWidthClasses[device]}`}
          >
            <iframe
              sandbox="allow-scripts"
              srcDoc={html}
              title={isFr ? 'Visualisation HTML' : 'HTML Preview'}
              className="w-full h-full border-0 bg-white"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
