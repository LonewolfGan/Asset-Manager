import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import { BLOG_POSTS } from "@/config/blog-data";
import { getResponsivePostsPerPage, formatBlogDate } from "@/config/blog-helpers";
import { useLocale } from "@/hooks/use-locale";
import { PageTitle, PageSubtitle } from "@/components/Typography";
import { BlogPagination } from "@/components/blog/BlogPagination";
import { SITE_CONFIG } from "@/config/site.config";

const BASE_URL = SITE_CONFIG.url;

function useResponsivePostsPerPage(): number {
  const [postsPerPage, setPostsPerPage] = useState(() => {
    if (typeof window === "undefined") return 15;
    return getResponsivePostsPerPage(window.innerWidth);
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateSize = () => {
      setPostsPerPage(getResponsivePostsPerPage(window.innerWidth));
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return postsPerPage;
}

export default function BlogIndex() {
  const { locale } = useLocale();
  const lang: "en" | "fr" = locale?.toLowerCase().startsWith("fr") ? "fr" : "en";
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = useResponsivePostsPerPage();

  const title = lang === "fr"
    ? `Blog : Guides pratiques | ${SITE_CONFIG.name}`
    : `Blog: How-to Guides | ${SITE_CONFIG.name}`;
  const description = lang === "fr"
    ? "Guides pratiques pour convertir des fichiers, traiter des images, et améliorer votre sécurité en ligne. Gratuit, sans inscription."
    : "Practical how-to guides for converting files, processing images, and improving your online security. Free, no account required.";
  const canonical = `${BASE_URL}/${lang}/blog`;
  const altLang = lang === "fr" ? "en" : "fr";
  const altCanonical = `${BASE_URL}/${altLang}/blog`;

  const readLabel = lang === "fr" ? "min de lecture" : "min read";
  const blogLabel = "Blog";
  const heroTitle = lang === "fr" ? "Guides pratiques" : "How-to Guides";
  const heroSubtitle = lang === "fr"
    ? "Conseils simples pour les tâches numériques de tous les jours."
    : "Simple tips for everyday digital tasks.";
  const readMoreLabel = lang === "fr" ? "Lire le guide" : "Read guide";

  const totalPages = Math.ceil(BLOG_POSTS.length / postsPerPage);
  const validCurrentPage = Math.min(currentPage, Math.max(1, totalPages));
  const startIndex = (validCurrentPage - 1) * postsPerPage;
  const paginatedPosts = BLOG_POSTS.slice(startIndex, startIndex + postsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const BLOG_LIST_SCHEMA = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: lang === "fr" ? `Blog ${SITE_CONFIG.name}` : `${SITE_CONFIG.name} Blog`,
    description,
    url: canonical,
    blogPost: BLOG_POSTS.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title[lang],
      url: `${BASE_URL}/${lang}/blog/${post.slug[lang]}`,
      datePublished: post.publishedAt,
      description: post.description[lang],
    })),
  };

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonical} />
        <link rel="alternate" hrefLang={lang} href={canonical} />
        <link rel="alternate" hrefLang={altLang} href={altCanonical} />
        <link rel="alternate" hrefLang="x-default" href={`${BASE_URL}/en/blog`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={`${BASE_URL}/og/home-${lang}.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={title} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={`${BASE_URL}/og/home-${lang}.png`} />
        <script type="application/ld+json">{JSON.stringify(BLOG_LIST_SCHEMA)}</script>
      </Helmet>

      <div className="container-wide" style={{ paddingTop: 40, paddingBottom: 80 }}>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 32, fontSize: 13, color: "var(--text-tertiary)" }}>
          <Link href={`/${lang}`} style={{ color: "var(--text-tertiary)", textDecoration: "none" }}>
            {lang === "fr" ? "Accueil" : "Home"}
          </Link>
          <span>›</span>
          <span style={{ color: "var(--text-primary)" }}>{blogLabel}</span>
        </nav>

        {/* Hero */}
        <div style={{ marginBottom: 48 }}>
          <PageTitle style={{ marginBottom: 16 }}>{heroTitle}</PageTitle>
          <PageSubtitle>{heroSubtitle}</PageSubtitle>
        </div>

        {/* Post grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
          {paginatedPosts.map((post) => (
            <Link
              key={post.slug.en}
              href={`/${lang}/blog/${post.slug[lang]}`}
              style={{ textDecoration: "none", display: "flex", flexDirection: "column" }}
            >
              <article
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-lg, 12px)",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  height: "100%",
                  boxSizing: "border-box",
                  transition: "border-color 140ms ease, box-shadow 140ms ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--accent)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-hover)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "none";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                  <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, lang)}</time>
                  <span>·</span>
                  <span>{post.readingMinutes} {readLabel}</span>
                </div>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "var(--card-title-size)", fontWeight: "var(--card-title-weight)" as React.CSSProperties["fontWeight"], color: "var(--text-primary)", lineHeight: 1.3, letterSpacing: "-0.01em", margin: 0 }}>
                  {post.title[lang]}
                </h2>
                <p style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0, flex: 1 }}>
                  {post.description[lang]}
                </p>
                <span style={{ fontSize: 13, color: "var(--accent)", fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
                  {readMoreLabel} →
                </span>
              </article>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        <BlogPagination
          currentPage={validCurrentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          lang={lang}
        />
      </div>
    </>
  );
}
