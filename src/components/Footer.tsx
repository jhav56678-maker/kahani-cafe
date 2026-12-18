import type { SiteConfig } from '../types/cafe.ts';
import { sanitizeSafeUrl } from '../utils/urlSafety.ts';
import { KahaniLogoMark } from './Navbar.tsx';

interface FooterProps {
  siteConfig: SiteConfig;
  onNavigate: (path: string, sectionId?: string) => void;
}

export function Footer({ siteConfig, onNavigate }: FooterProps) {
  const { footer, header } = siteConfig;

  return (
    <footer
      style={{
        backgroundColor: footer.backgroundColor || '#30251F',
        color: footer.textColor || '#FFF8EF',
      }}
      className="pt-16 pb-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Column 1: Logo + Brand Introduction */}
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-2.5"
            >
              {header.useCustomLogo && header.logoUrl ? (
                <img
                  src={sanitizeSafeUrl(header.logoUrl, '')}
                  alt={header.cafeName}
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/20"
                />
              ) : (
                <KahaniLogoMark className="w-8 h-8 shrink-0" />
              )}
              <span className="font-heading text-lg font-bold tracking-tight text-white">
                {header.cafeName || 'KAHANI CAFE'}
              </span>
            </a>
            <p className="mt-4 text-sm opacity-80 leading-relaxed">
              {footer.brandIntro}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold text-[#D9A441] tracking-wide mb-4">
              {footer.quickLinksTitle || 'Quick Links'}
            </h3>
            <ul className="space-y-2.5 text-sm opacity-80">
              {footer.quickLinks.map((ql) => {
                const safePath = sanitizeSafeUrl(ql.path, '/');
                return (
                  <li key={ql.id}>
                    <a
                      href={safePath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(safePath);
                      }}
                      className="hover:text-[#D9A441] transition-colors"
                    >
                      {ql.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Our Menu */}
          <div>
            <h3 className="font-heading text-sm font-bold text-[#D9A441] tracking-wide mb-4">
              {footer.menuColumnTitle || 'Our Menu'}
            </h3>
            <ul className="space-y-2.5 text-sm opacity-80">
              {['Coffee', 'Beverages', 'Fast Food', 'Desserts'].map((category) => (
                <li key={category}>
                  <a
                    href="/menu"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/menu');
                    }}
                    className="hover:text-[#D9A441] transition-colors"
                  >
                    {category}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Details */}
          <div>
            <h3 className="font-heading text-sm font-bold text-[#D9A441] tracking-wide mb-4">
              Contact Details
            </h3>
            <ul className="space-y-2.5 text-sm opacity-80">
              <li>
                {siteConfig.address}, {siteConfig.city}
              </li>
              <li className="tabular-nums">{siteConfig.phone}</li>
              <li>{siteConfig.email}</li>
              <li className="pt-2 flex items-center gap-4">
                <a
                  href={sanitizeSafeUrl(siteConfig.instagramUrl, 'https://instagram.com')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D9A441] transition-colors"
                >
                  Instagram
                </a>
                <a
                  href={sanitizeSafeUrl(siteConfig.facebookUrl, 'https://facebook.com')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D9A441] transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={sanitizeSafeUrl(siteConfig.youtubeUrl, 'https://youtube.com')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D9A441] transition-colors"
                >
                  YouTube
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Policies */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-75">
          <p>{footer.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy-policy');
              }}
              className="hover:text-[#D9A441] transition-colors"
            >
              {footer.privacyLabel || 'Privacy Policy'}
            </a>
            <span aria-hidden="true">|</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms-and-conditions');
              }}
              className="hover:text-[#D9A441] transition-colors"
            >
              {footer.termsLabel || 'Terms & Conditions'}
            </a>
            <span aria-hidden="true">|</span>
            <a
              href="/refund-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/refund-policy');
              }}
              className="hover:text-[#D9A441] transition-colors"
            >
              {footer.refundLabel || 'Refund Policy'}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
