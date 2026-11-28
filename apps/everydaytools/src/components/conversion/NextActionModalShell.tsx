import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { WorkflowCard } from '@/components/ui/workflow-card';

export interface WorkflowActionItem {
  id: string;
  shortTag: string;
  tagColor: string;
  title: string;
  description: string;
  ctaText: string;
  route: string;
  supportsHandoff: boolean;
  graphic: React.ReactNode;
  accentBorder: string;
  glowColor: string;
  tag?: string;
}

export interface NextActionModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitleMobile?: string;
  closeLabel?: string;
  moreActionsLabel?: (count: number) => string;
  actions: WorkflowActionItem[];
  onSelectAction: (action: WorkflowActionItem) => void;
}

/**
 * High-end architectural continuum modal shell (SSOT)
 * Preserves 100% double-bezel concentric radii, zero internal header clutter,
 * strict responsive layout (Desktop: 6, Tablet: 4, Mobile: 2), and floating bottom close button.
 */
export function NextActionModalShell({
  isOpen,
  onClose,
  title,
  subtitleMobile: _ignoredSubtitle,
  closeLabel = 'Fermer',
  moreActionsLabel,
  actions,
  onSelectAction,
}: NextActionModalShellProps) {
  const [showAllMobile, setShowAllMobile] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        bare
        className="max-w-[1280px] w-[96vw] sm:w-[94vw] max-h-[96dvh] p-0 border-0 border-none bg-transparent dark:bg-transparent shadow-none rounded-none focus:outline-none flex flex-col items-center gap-3 sm:gap-4 my-auto"
      >
        <DialogTitle className="sr-only">{title ?? 'Actions'}</DialogTitle>
        {/* ─── DOUBLE-BEZEL OUTER SHELL ─── */}
        <div className="relative w-full rounded-[1.75rem] sm:rounded-[2.5rem] p-1.5 sm:p-2.5 bg-zinc-200/80 dark:bg-zinc-800/60 border border-zinc-300/80 dark:border-white/10 shadow-2xl backdrop-blur-2xl flex flex-col overflow-hidden">
          {/* ─── INNER CORE ─── */}
          <div className="w-full rounded-[calc(1.75rem-0.375rem)] sm:rounded-[calc(2.5rem-0.625rem)] bg-[#F6F7F9] dark:bg-[#0A0A0D] p-3 sm:p-4.5 md:p-5 flex flex-col justify-between text-left overflow-y-auto max-h-[calc(96dvh-4.5rem)]">
            
            {/* ─── RESPONSIVE GRID : 2 ON MOBILE, 4 ON TABLET, 6 ON DESKTOP ─── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5 w-full flex-grow my-0.5 items-stretch">
              {actions.slice(0, 6).map((action, idx) => (
                <div
                  key={action.id}
                  className={`h-full ${
                    idx < 2
                      ? 'block'
                      : idx < 4
                      ? (showAllMobile ? 'block' : 'hidden sm:block')
                      : (showAllMobile ? 'block' : 'hidden lg:block')
                  }`}
                >
                  <WorkflowCard
                    tag={action.tag ?? action.shortTag}
                    tagColor={action.tagColor}
                    title={action.title}
                    description={action.description}
                    ctaText={action.ctaText}
                    graphic={action.graphic}
                    accentBorder={action.accentBorder}
                    glowColor={action.glowColor}
                    onSelect={() => onSelectAction(action)}
                  />
                </div>
              ))}
            </div>

            {/* Mobile Expander for remaining actions if present */}
            {!showAllMobile && actions.length > 2 && (
              <div className="sm:hidden pt-2 pb-1 text-center shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAllMobile(true)}
                  className="text-xs font-mono font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white py-1 px-3.5 rounded-full bg-zinc-200/60 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {moreActionsLabel
                      ? moreActionsLabel(actions.length - 2)
                      : `+ ${actions.length - 2} ${closeLabel === 'Close' ? 'more actions' : 'autres actions'}`}
                  </span>
                </button>
              </div>
            )}

          </div>
        </div>

        {/* ─── FLOATING EXTERNAL CLOSE BUTTON (Style Apple / Linear / VisionOS) ─── */}
        <div className="flex items-center justify-center shrink-0">
          <button
            type="button"
            onClick={onClose}
            data-testid="next-action-modal-floating-close-btn"
            aria-label={closeLabel}
            className="h-10 px-5 rounded-full bg-zinc-900/90 dark:bg-zinc-100/95 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs sm:text-sm font-medium shadow-2xl backdrop-blur-md border border-white/20 dark:border-black/10 flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform transition-colors duration-150 select-none shrink-0"
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{closeLabel}</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default NextActionModalShell;
