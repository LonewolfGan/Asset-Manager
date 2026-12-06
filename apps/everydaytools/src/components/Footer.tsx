import { Link } from 'wouter';
import { useLocale } from '@/hooks/use-locale';
import { useIsMobile } from '@/hooks/use-mobile';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { SITE_CONFIG } from '@/config/site.config';
import { getLocalizedHomePath, getLocalizedToolPath, getLocalizedTrustPath } from '@/lib/localized-routes';

const TOOL_COLUMNS_KEYS = [
  {
    key: "pdf" as const,
    links: [
      { slug: "pdf-to-word", href: "/pdf-to-word" },
      { slug: "pdf-to-text", href: "/pdf-to-text" },
      { slug: "pdf-compress", href: "/pdf-compress" },
      { slug: "pdf-merge", href: "/pdf-merge" },
      { slug: "pdf-split", href: "/pdf-split" },
      { slug: "pdf-protect", href: "/pdf-protect" },
    ],
  },
  {
    key: "images" as const,
    links: [
      { slug: "png-to-webp", href: "/png-to-webp" },
      { slug: "background-remover", href: "/background-remover" },
      { slug: "image-compress", href: "/image-compress" },
      { slug: "image-resize", href: "/image-resize" },
      { slug: "heic-to-jpg", href: "/heic-to-jpg" },
      { slug: "image-to-pdf", href: "/image-to-pdf" },
    ],
  },
  {
    key: "utilities" as const,
    links: [
      { slug: "metadata-cleaner", href: "/metadata-cleaner" },
      { slug: "ai-text-scrubber", href: "/ai-text-scrubber" },
      { slug: "password-generator", href: "/password-generator" },
      { slug: "currency-converter", href: "/currency-converter" },
      { slug: "unit-converter", href: "/unit-converter" },
      { slug: "speed-test", href: "/speed-test" },
    ],
  },
];

export default function Footer() {
  const { t, locale } = useLocale();
  const isMobile = useIsMobile();

  const footerLinks = [
    { label: 'Contact', href: getLocalizedTrustPath('contact', locale) },
    { label: t.footer.changelog, href: getLocalizedTrustPath('changelog', locale) },
    { label: t.footer.legalNotice, href: getLocalizedTrustPath('legal-notice', locale) },
    { label: t.footer.privacyPolicy, href: getLocalizedTrustPath('privacy', locale) },
    { label: t.footer.termsOfService, href: getLocalizedTrustPath('terms', locale) },
    { label: t.footer.cookiePolicy, href: getLocalizedTrustPath('cookies', locale) },
    { label: t.footer.security, href: getLocalizedTrustPath('security', locale) },
  ];

  const manageConsent = () => {
    window.dispatchEvent(new Event('et:show-consent'));
  };

  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      background: 'var(--bg-elevated)',
      fontFamily: 'var(--font-ui)',
      marginTop: 'auto',
    }}>
      {/* 4-column grid: brand + 3 tool categories */}
      <div
        className="container-wide"
        style={{
          paddingTop: isMobile ? 48 : 72,
          paddingBottom: isMobile ? 48 : 72,
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr 1fr' : '1.4fr 1fr 1fr 1fr',
          gap: isMobile ? '40px 32px' : '0 40px',
        }}
      >
        {/* Brand — spans full width on mobile */}
        <div style={{
          gridColumn: isMobile ? '1 / -1' : 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}>
          <Link href={getLocalizedHomePath(locale)} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', width: 'fit-content', color: 'var(--text-primary)' }}>
            <BrandLogo size={28} />
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-base)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
            }}>
              {SITE_CONFIG.shortName}
            </span>
          </Link>
          <p style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
            lineHeight: 1.65,
            margin: 0,
            maxWidth: 240,
          }}>
            {t.footer.tagline}
          </p>
          <div style={{ marginTop: 16, width: '100%', maxWidth: 250 }}>
            <a
              href={SITE_CONFIG.social.kofiUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Support me on Ko-fi"
              title="Support me on Ko-fi"
              style={{ display: 'block', width: '100%' }}
            >
              <img
                src="/support_me_on_kofi_badge_red.png"
                alt="Support me on Ko-fi"
                width={672}
                height={356}
                style={{ width: '100%', maxWidth: 250, height: 'auto', display: 'block', borderRadius: 14 }}
                loading="lazy"
                decoding="async"
              />
            </a>
          </div>
        </div>

        {/* Tool link columns */}
        {TOOL_COLUMNS_KEYS.map((col) => (
          <div key={col.key}>
            <p style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              margin: '0 0 16px',
            }}>
              {t.footer.columns[col.key]}
            </p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={getLocalizedToolPath(l.slug, locale)}
                    style={{
                      fontSize: 'var(--text-sm)',
                      color: 'var(--text-secondary)',
                      textDecoration: 'none',
                      transition: 'color 120ms ease',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-primary)')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)')}
                  >
                    {t.nav.links[l.slug] ?? l.slug}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar (Copyright & Links) — Moved ABOVE the separation line */}
      <div
        className="container-wide"
        style={{
          paddingTop: isMobile ? 8 : 12,
          paddingBottom: isMobile ? 24 : 32,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: isMobile ? 12 : 16,
        }}
      >
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
          &copy; {new Date().getFullYear()} {SITE_CONFIG.name}. {t.footer.rights}
        </span>
        <nav style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: isMobile ? '8px 20px' : 24 }}>
          {footerLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--text-tertiary)',
                textDecoration: 'none',
                transition: 'color 120ms ease',
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-primary)')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-tertiary)')}
            >
              {l.label}
            </Link>
          ))}
          <button
            onClick={manageConsent}
            style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--text-tertiary)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              fontFamily: 'var(--font-ui)',
              transition: 'color 120ms ease',
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-tertiary)')}
          >
            {t.footer.cookiePreferences}
          </button>
        </nav>
      </div>

      {/* Separation line — hidden on mobile */}
      <div className="hidden md:block" style={{ borderTop: '1px solid var(--border)' }} />

      {/* Giant Cropped Wordmark in Dot Matrix Style — hidden on mobile */}
      <div
        className="hidden md:flex w-full overflow-hidden select-none pointer-events-none relative justify-center items-end"
        style={{ lineHeight: 1 }}
        aria-hidden="true"
      >
        <span
          className="footer-dot-matrix-wave font-black tracking-[-0.03em] whitespace-nowrap text-center select-none"
          style={{
            fontFamily: '"Bricolage Grotesque", "Outfit", "Space Grotesk", system-ui, sans-serif',
            fontSize: 'clamp(3.5rem, 13.5vw, 16rem)',
            lineHeight: 0.82,
            transform: 'translateY(28%)',
            display: 'block',
            WebkitMaskImage: 'radial-gradient(circle 2.2px at 3.5px 3.5px, #000 100%, transparent 0)',
            maskImage: 'radial-gradient(circle 2.2px at 3.5px 3.5px, #000 100%, transparent 0)',
            WebkitMaskSize: '7px 7px',
            maskSize: '7px 7px',
          }}
        >
          {SITE_CONFIG.shortName.toUpperCase()}
        </span>
      </div>
    </footer>
  );
}
