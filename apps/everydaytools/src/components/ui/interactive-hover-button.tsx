import React from "react";
import { SendHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InteractiveHoverButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  fillClassName?: string;
  hoverBorderClassName?: string;
  hoverTextClassName?: string;
}

export function InteractiveHoverButton({
  children,
  className,
  icon,
  fillClassName,
  hoverBorderClassName,
  hoverTextClassName,
  ...props
}: InteractiveHoverButtonProps) {
  return (
    <button
      className={cn(
        "group relative inline-flex items-center justify-center overflow-hidden rounded-xl border border-foreground/20 bg-background px-6 py-2.5 font-medium text-xs sm:text-sm text-foreground shadow-xs transition-colors duration-300 ease-out active:scale-[0.97] cursor-pointer select-none",
        hoverBorderClassName ?? "hover:border-[var(--accent)]",
        className
      )}
      {...props}
    >
      {/* Fluid animated fill layer from left to right */}
      <span
        className={cn(
          "absolute inset-0 origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100",
          fillClassName ?? "bg-[var(--accent)]"
        )}
      />

      {/* Resting state content (with messenger plane icon) */}
      <span className="relative z-10 inline-flex items-center gap-2 transition-[transform,opacity] duration-300 ease-out group-hover:translate-x-2 group-hover:opacity-0">
        <span>{children}</span>
        {icon ?? <SendHorizontal className="size-4 shrink-0" />}
      </span>

      {/* Hover revealed content */}
      <span
        className={cn(
          "absolute z-10 inline-flex items-center gap-2 transition-[transform,opacity] duration-300 ease-out -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
          hoverTextClassName ?? "text-[var(--accent-text)]"
        )}
      >
        <span>{children}</span>
        {icon ?? <SendHorizontal className="size-4 shrink-0" />}
      </span>
    </button>
  );
}
