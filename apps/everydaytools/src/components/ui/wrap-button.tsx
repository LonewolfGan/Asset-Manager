import React, { useState, useCallback } from 'react';
import { MoveRight, CornerDownLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ActionTooltip } from '@/components/ui/tooltip';
import { useLocale } from '@/hooks/use-locale';

export interface WrapButtonProps {
  /** Current wrap state: true = wrapped (soft wrap), false = unwrapped (no wrap) */
  wrapped: boolean;
  /** Callback fired when wrap state is toggled */
  onToggle?: (nextWrapped: boolean) => void;
  /** Standard onClick fallback */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Visible text label (e.g. "Wrap" or "Retour à la ligne"). Set to false or omit for icon-only mode if size="icon" */
  label?: React.ReactNode;
  /** Label shown when wrapped (defaults to label) */
  activeLabel?: React.ReactNode;
  /** Visual display variant */
  variant?: 'default' | 'ghost' | 'outline' | 'pill' | 'icon' | 'custom';
  /** Size variant */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  /** Additional CSS class names */
  className?: string;
  /** Tooltip / title when inactive */
  title?: string;
  /** Tooltip / title when active */
  activeTitle?: string;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Optional React children as label */
  children?: React.ReactNode;
}

export const WrapButton: React.FC<WrapButtonProps> = ({
  wrapped,
  onToggle,
  onClick,
  label,
  activeLabel,
  variant = 'default',
  size = 'sm',
  className = '',
  title,
  activeTitle,
  disabled = false,
  children,
}) => {
  const { locale } = useLocale();
  const [isOpen, setIsOpen] = useState(false);

  const isFr = locale === 'FR';
  const defaultTitle = isFr ? 'Retour à la ligne : Désactivé' : 'Word wrap: Off';
  const defaultActiveTitle = isFr ? 'Retour à la ligne : Activé' : 'Word wrap: On';

  const resolvedTitle = isFr ? (title ?? defaultTitle) : defaultTitle;
  const resolvedActiveTitle = isFr ? (activeTitle ?? defaultActiveTitle) : defaultActiveTitle;
  const displayTitle = wrapped ? resolvedActiveTitle : resolvedTitle;

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (disabled) return;

      const next = !wrapped;
      onToggle?.(next);
      onClick?.(e);

      // Dismiss tooltip immediately upon click and blur to prevent lingering focus
      setIsOpen(false);
      e.currentTarget.blur();
    },
    [disabled, wrapped, onToggle, onClick]
  );

  // Resolved label
  const resolvedLabel = children !== undefined ? children : label;
  const isIconOnly = variant === 'icon' || size === 'icon' || (resolvedLabel === undefined && children === undefined);

  // Dynamic icon swap: MoveRight (unwrapped / continuous line) <-> CornerDownLeft (wrapped / carriage return)
  const Icon = wrapped ? CornerDownLeft : MoveRight;

  const defaultInactiveText = locale === 'FR' ? 'Wrap inactif' : 'Wrap: Off';
  const defaultActiveText = locale === 'FR' ? 'Wrap actif' : 'Wrap: On';

  let displayText: React.ReactNode;
  if (locale === 'FR') {
    displayText = wrapped
      ? (activeLabel ?? (resolvedLabel === 'Wrap' || resolvedLabel === undefined ? defaultActiveText : resolvedLabel))
      : (resolvedLabel === 'Wrap' || resolvedLabel === undefined ? defaultInactiveText : resolvedLabel);
  } else {
    // English mode: never display legacy French string
    displayText = wrapped ? defaultActiveText : defaultInactiveText;
  }

  // Variant classes: lightweight, transparent, matching PaneUploadTrigger
  let variantClasses = '';
  if (variant === 'default' || variant === 'ghost' || variant === 'outline') {
    variantClasses = wrapped
      ? 'border-transparent bg-zinc-100/70 dark:bg-zinc-800/60 text-zinc-950 dark:text-zinc-100 font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800'
      : 'border-transparent bg-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800';
  } else if (variant === 'pill') {
    variantClasses = wrapped
      ? 'rounded-full border-transparent bg-zinc-100/70 dark:bg-zinc-800/60 text-zinc-950 dark:text-zinc-100 font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800'
      : 'rounded-full border-transparent bg-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800';
  } else if (variant === 'icon') {
    variantClasses = wrapped
      ? 'border-transparent bg-zinc-100/70 dark:bg-zinc-800/60 text-zinc-950 dark:text-zinc-100 font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800'
      : 'border-transparent bg-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800';
  }

  // Size classes
  let sizeClasses = '';
  let iconSize = 13;
  if (size === 'xs') {
    sizeClasses = isIconOnly ? 'w-6 h-6 p-0 rounded-md shrink-0' : 'h-6 px-2 text-[11px] rounded-md gap-1';
    iconSize = 11;
  } else if (size === 'sm') {
    sizeClasses = isIconOnly ? 'w-7 h-7 p-0 rounded-md shrink-0' : 'h-7 px-2.5 text-xs rounded-md gap-1.5';
    iconSize = 13;
  } else if (size === 'md') {
    sizeClasses = isIconOnly ? 'w-8 h-8 p-0 rounded-md shrink-0' : 'h-8 px-3 text-xs rounded-md gap-1.5';
    iconSize = 14;
  } else if (size === 'lg') {
    sizeClasses = isIconOnly ? 'w-9 h-9 p-0 rounded-xl shrink-0' : 'h-9 px-3.5 text-sm rounded-xl gap-2';
    iconSize = 15;
  } else if (size === 'icon') {
    sizeClasses = 'w-7 h-7 p-0 rounded-md shrink-0';
    iconSize = 13;
  }

  return (
    <ActionTooltip
      label={displayTitle}
      side="top"
      sideOffset={8}
      delayDuration={300}
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleClick}
        disabled={disabled}
        aria-pressed={wrapped}
        aria-label={displayTitle}
        className={cn(
          'group relative inline-flex items-center justify-center font-medium select-none cursor-pointer',
          'transition-colors duration-150',
          'active:scale-[0.98] transition-transform duration-150',
          'outline-none focus:outline-none focus-visible:outline-none',
          'disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed',
          variantClasses,
          sizeClasses,
          className
        )}
      >
        <Icon
          size={iconSize}
          strokeWidth={wrapped ? 2.2 : 1.75}
          className={cn(
            'shrink-0 transition-transform duration-150',
            wrapped
              ? 'text-zinc-900 dark:text-zinc-100'
              : 'text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100'
          )}
        />

        {!isIconOnly && (
          <span className="font-mono tracking-tight select-none">
            {displayText}
          </span>
        )}
      </button>
    </ActionTooltip>
  );
};

export default WrapButton;
