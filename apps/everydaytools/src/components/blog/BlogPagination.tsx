import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

export function getPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 8) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis-start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    totalPages,
  ];
}

export interface BlogPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  lang: "en" | "fr";
}

export const BlogPagination: React.FC<BlogPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  lang,
}) => {
  if (totalPages <= 1) return null;

  const items = getPaginationItems(currentPage, totalPages);
  const prevLabel = lang === "fr" ? "Précédent" : "Previous";
  const nextLabel = lang === "fr" ? "Suivant" : "Next";
  const prevAria = lang === "fr" ? "Page précédente" : "Previous page";
  const nextAria = lang === "fr" ? "Page suivante" : "Next page";

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1 sm:gap-2 mt-12 w-full max-w-full overflow-x-auto py-2 select-none"
    >
      {/* Bouton Précédent */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label={prevAria}
        style={{
          border: "none",
          background: "transparent",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 8px",
          fontSize: 13,
          fontWeight: 500,
          color: currentPage === 1 ? "var(--text-tertiary)" : "var(--text-secondary)",
          cursor: currentPage === 1 ? "not-allowed" : "pointer",
          opacity: currentPage === 1 ? 0.35 : 1,
          transition: "color 140ms ease, opacity 140ms ease",
        }}
        className="active:scale-[0.98]"
        onMouseEnter={(e) => {
          if (currentPage !== 1) {
            (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
          }
        }}
        onMouseLeave={(e) => {
          if (currentPage !== 1) {
            (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
          }
        }}
      >
        <span className="sm:hidden flex items-center justify-center">
          <ChevronLeft size={16} strokeWidth={2} />
        </span>
        <span className="hidden sm:inline">← {prevLabel}</span>
      </button>

      {/* Pages & Ellipses */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        {items.map((item, idx) => {
          if (typeof item === "string") {
            return (
              <span
                key={`${item}-${idx}`}
                aria-hidden="true"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 22,
                  height: 36,
                  color: "var(--text-tertiary)",
                  fontSize: 14,
                  userSelect: "none",
                }}
              >
                …
              </span>
            );
          }

          const isActive = currentPage === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Page ${item}`}
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? "#ffffff" : "var(--text-secondary)",
                background: isActive ? "var(--accent)" : "transparent",
                border: `1px solid ${isActive ? "var(--accent)" : "var(--border)"}`,
                cursor: "pointer",
                transition: "border-color 140ms ease, background 140ms ease, color 140ms ease",
                boxSizing: "border-box",
              }}
              className="active:scale-[0.98]"
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--accent)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                }
              }}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* Bouton Suivant */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label={nextAria}
        style={{
          border: "none",
          background: "transparent",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 8px",
          fontSize: 13,
          fontWeight: 500,
          color: currentPage === totalPages ? "var(--text-tertiary)" : "var(--text-secondary)",
          cursor: currentPage === totalPages ? "not-allowed" : "pointer",
          opacity: currentPage === totalPages ? 0.35 : 1,
          transition: "color 140ms ease, opacity 140ms ease",
        }}
        className="active:scale-[0.98]"
        onMouseEnter={(e) => {
          if (currentPage !== totalPages) {
            (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
          }
        }}
        onMouseLeave={(e) => {
          if (currentPage !== totalPages) {
            (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
          }
        }}
      >
        <span className="hidden sm:inline">{nextLabel} →</span>
        <span className="sm:hidden flex items-center justify-center">
          <ChevronRight size={16} strokeWidth={2} />
        </span>
      </button>
    </nav>
  );
};
