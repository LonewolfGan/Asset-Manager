import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { BlogPagination, getPaginationItems } from "@/components/blog/BlogPagination";

describe("BlogPagination Component & Windowing Logic", () => {
  describe("getPaginationItems windowing algorithm", () => {
    it("returns all page numbers when totalPages <= 8", () => {
      expect(getPaginationItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
      expect(getPaginationItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(getPaginationItems(4, 8)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });

    it("windows start correctly when currentPage is near start", () => {
      // 1, 2, 3, 4, 5, '...', 20
      expect(getPaginationItems(1, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 20]);
      expect(getPaginationItems(3, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 20]);
      expect(getPaginationItems(4, 20)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 20]);
    });

    it("windows end correctly when currentPage is near end", () => {
      // 1, '...', 16, 17, 18, 19, 20
      expect(getPaginationItems(20, 20)).toEqual([1, "ellipsis-start", 16, 17, 18, 19, 20]);
      expect(getPaginationItems(18, 20)).toEqual([1, "ellipsis-start", 16, 17, 18, 19, 20]);
      expect(getPaginationItems(17, 20)).toEqual([1, "ellipsis-start", 16, 17, 18, 19, 20]);
    });

    it("windows middle with two ellipses when currentPage is in middle", () => {
      // 1, '...', 9, 10, 11, '...', 20
      expect(getPaginationItems(10, 20)).toEqual([1, "ellipsis-start", 9, 10, 11, "ellipsis-end", 20]);
    });
  });

  describe("BlogPagination Component Rendering", () => {
    it("renders previous and next controls with responsive accessibility labels", () => {
      const html = renderToString(
        <BlogPagination
          currentPage={1}
          totalPages={20}
          onPageChange={() => {}}
          lang="fr"
        />
      );

      expect(html).toContain('aria-label="Pagination"');
      expect(html).toContain('aria-label="Page précédente"');
      expect(html).toContain('aria-label="Page suivante"');
      expect(html).toContain("Précédent");
      expect(html).toContain("Suivant");
      // Page 1 is disabled for previous
      expect(html).toContain("disabled");
      // Active page 1 has aria-current="page"
      expect(html).toContain('aria-current="page"');
    });

    it("renders ellipsis indicators cleanly when pages are windowed", () => {
      const html = renderToString(
        <BlogPagination
          currentPage={10}
          totalPages={20}
          onPageChange={() => {}}
          lang="en"
        />
      );

      expect(html).toContain('aria-label="Previous page"');
      expect(html).toContain('aria-label="Next page"');
      expect(html).toContain("Previous");
      expect(html).toContain("Next");
      // Contains both 1, 9, 10, 11, 20 and ellipsis
      expect(html).toContain('aria-label="Page 1"');
      expect(html).toContain('aria-label="Page 9"');
      expect(html).toContain('aria-label="Page 10"');
      expect(html).toContain('aria-label="Page 11"');
      expect(html).toContain('aria-label="Page 20"');
      expect(html).toContain("…");
    });

    it("renders mobile-friendly responsive wrappers to prevent overflow", () => {
      const html = renderToString(
        <BlogPagination
          currentPage={5}
          totalPages={20}
          onPageChange={() => {}}
          lang="fr"
        />
      );

      // Verify responsive classes (such as hidden on small screens for text, flex layout)
      expect(html).toContain("flex");
      expect(html).toContain("items-center");
    });

    it("prevents mobile overflow by capping rendered buttons to a compact window rather than 20 buttons", () => {
      const html = renderToString(
        <BlogPagination
          currentPage={1}
          totalPages={20}
          onPageChange={() => {}}
          lang="fr"
        />
      );

      // Matches button tags
      const buttonMatches = html.match(/<button/g) || [];
      // 2 navigation buttons (Prev, Next) + 6 page buttons = 8 buttons total (never 22 buttons!)
      expect(buttonMatches.length).toBe(8);
      // Page 6 through 19 are omitted in windowing
      expect(html).not.toContain('aria-label="Page 8"');
      expect(html).not.toContain('aria-label="Page 12"');
    });
  });
});
