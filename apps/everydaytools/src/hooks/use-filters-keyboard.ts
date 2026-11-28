import { useEffect } from 'react';

export interface FiltersKeyboardOptions {
  viewMode: string;
  isExportMenuOpen: boolean;
  setIsHoldingOriginal: (holding: boolean) => void;
  setIsExportMenuOpen: (open: boolean) => void;
  onResetAll: () => void;
  onFullReset: () => void;
}

export function useFiltersKeyboard({
  viewMode,
  isExportMenuOpen,
  setIsHoldingOriginal,
  setIsExportMenuOpen,
  onResetAll,
  onFullReset,
}: FiltersKeyboardOptions): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'Space' && viewMode === 'direct' && !e.repeat) {
        e.preventDefault();
        if (!e.repeat) {
          setIsHoldingOriginal(true);
        }
      }
      if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        onResetAll();
      }
      if (e.key === 'Escape') {
        if (isExportMenuOpen) {
          e.preventDefault();
          setIsExportMenuOpen(false);
        } else {
          e.preventDefault();
          onFullReset();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsHoldingOriginal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [viewMode, isExportMenuOpen, setIsHoldingOriginal, setIsExportMenuOpen, onResetAll, onFullReset]);
}
