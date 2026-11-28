import React from "react";

export interface BrandLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

/**
 * EverydayTools Asterisk Brandmark
 * 6-pointed geometric asterisk:
 * - 5 neutral arms (pure #FFFFFF in dark mode, deep #18181B in light mode)
 * - 1 signature accent orange arm (#FF6B35) pointing top-right (30°) with dimensional relief facet
 */
export function BrandLogo({ size = 28, className = "", style, ...props }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`brand-logo-mark ${className}`.trim()}
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "middle", flexShrink: 0, ...style }}
      {...props}
    >
      <style>{`
        .brand-arm-neutral {
          fill: var(--text-primary, #18181B);
        }
        :root[data-theme="dark"] .brand-arm-neutral,
        [data-theme="dark"] .brand-arm-neutral,
        .dark .brand-arm-neutral {
          fill: #FFFFFF !important;
        }
        @media (prefers-color-scheme: dark) {
          :root:not([data-theme="light"]) .brand-arm-neutral {
            fill: #FFFFFF;
          }
        }
      `}</style>

      {/* 5 Neutral arms (Dark/White theme-adaptive) */}
      <g className="brand-arm-neutral">
        {/* Vertical Spoke (90° / 270°) */}
        <rect x="40" y="6" width="20" height="88" />
        {/* Diagonal Spoke (150° / 330°) */}
        <rect x="40" y="6" width="20" height="88" transform="rotate(-60 50 50)" />
        {/* Bottom-Left Spoke (210°) */}
        <rect x="40" y="50" width="20" height="44" transform="rotate(60 50 50)" />
      </g>

      {/* Signature Accent Orange Spoke (Top-Right 30°) */}
      <g>
        {/* Main Orange Bar */}
        <rect x="40" y="6" width="20" height="44" transform="rotate(60 50 50)" fill="#FF6B35" />
        {/* Physical depth facet */}
        <polygon points="50,50 40,50 40,40" transform="rotate(60 50 50)" fill="#C8481A" />
      </g>
    </svg>
  );
}

export default BrandLogo;
