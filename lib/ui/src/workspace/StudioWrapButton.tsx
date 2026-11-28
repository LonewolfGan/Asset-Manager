import React from 'react';
import { MoveRight, CornerDownLeft } from 'lucide-react';
import type { WrapToggleMeta } from './types';

export interface StudioWrapButtonProps {
  wrap: WrapToggleMeta;
  testId?: string;
  isFr?: boolean;
}

export const StudioWrapButton: React.FC<StudioWrapButtonProps> = ({
  wrap,
  testId = 'studio-wrap',
  isFr = true,
}) => {
  const Icon = wrap.wrapped ? CornerDownLeft : MoveRight;

  const defaultTitle = isFr
    ? wrap.wrapped
      ? 'Retour à la ligne : Activé'
      : 'Retour à la ligne : Désactivé'
    : wrap.wrapped
    ? 'Word wrap: On'
    : 'Word wrap: Off';

  const defaultInactiveText = isFr ? 'Wrap inactif' : 'Wrap: Off';
  const defaultActiveText = isFr ? 'Wrap actif' : 'Wrap: On';
  
  let displayText: string;
  if (isFr) {
    if (wrap.wrapped) {
      displayText = wrap.activeLabel || (wrap.label && wrap.label !== 'Wrap' && wrap.label !== 'Retour à la ligne' ? `${wrap.label} actif` : defaultActiveText);
    } else {
      displayText = wrap.label && wrap.label !== 'Wrap' && wrap.label !== 'Retour à la ligne' ? `${wrap.label} inactif` : defaultInactiveText;
    }
  } else {
    // English mode: strictly enforce English without French string leak
    displayText = wrap.wrapped ? defaultActiveText : defaultInactiveText;
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    wrap.onToggle(!wrap.wrapped);
    e.currentTarget.blur();
  };

  return (
    <button
      type="button"
      data-testid={testId}
      onMouseDown={(e) => e.preventDefault()}
      onClick={handleClick}
      title={defaultTitle}
      aria-pressed={wrap.wrapped}
      aria-label={defaultTitle}
      className={`group inline-flex items-center gap-1.5 h-7 px-2 sm:px-2.5 rounded-md text-xs font-medium transition-colors select-none cursor-pointer active:scale-[0.98] outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600 ${
        wrap.wrapped
          ? 'text-zinc-950 dark:text-zinc-100 font-semibold bg-zinc-100/70 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 bg-transparent'
      }`}
    >
      <Icon
        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
          wrap.wrapped
            ? 'text-zinc-900 dark:text-zinc-100'
            : 'text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100'
        }`}
        strokeWidth={wrap.wrapped ? 2.2 : 1.75}
      />
      <span className="hidden sm:inline">{displayText}</span>
    </button>
  );
};
