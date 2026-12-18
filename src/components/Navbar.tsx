import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { HeaderConfig } from '../types/cafe.ts';
import { isExternalHttpUrl, sanitizeSafeUrl } from '../utils/urlSafety.ts';

interface NavbarProps {
  currentPath: string;
  headerConfig: HeaderConfig;
  onNavigate: (path: string, sectionId?: string) => void;
}

export function KahaniLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="18.5" stroke="#5C3A21" strokeWidth="1.5" fill="#FFF8EF" />
      <path
        d="M12 19C12 24.5 15.5 28 20 28C24.5 28 28 24.5 28 19H12Z"
        fill="#5C3A21"
      />
      <path
        d="M28 20.5H29.5C31.2 20.5 32.5 21.7 32.5 23.2C32.5 24.7 31.2 25.8 29.5 25.8H27.2"
        stroke="#5C3A21"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16.5 14.5C16.5 12.8 18 12.2 18 10.5"
        stroke="#D9A441"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M21 15C21 13 22.5 12.2 22.5 10"
        stroke="#D9A441"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <line x1="11" y1="30.5" x2="29" y2="30.5" stroke="#D9A441" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Navbar({ currentPath, headerConfig, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (rawPath: string) => {
    setMobileOpen(false);
    const safePath = sanitizeSafeUrl(rawPath, '/');
    if (isExternalHttpUrl(safePath)) {
      window.location.assign(safePath);
      return;
    }
    onNavigate(safePath);
  };

  const safeCtaLink = sanitizeSafeUrl(headerConfig.ctaLink, '/reserve');

  return (
    <header
      style={{
        backgroundColor: headerConfig.backgroundColor || '#FFF8EF',
      }}
      className={`${
        headerConfig.sticky ? 'sticky top-0 z-40' : 'relative z-40'
      } w-full backdrop-blur-md border-b border-[#D8BFA3]/60`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Mark + Single-Line Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A441] rounded-sm"
        >
          {headerConfig.useCustomLogo && headerConfig.logoUrl ? (
            <img
              src={sanitizeSafeUrl(headerConfig.logoUrl, '')}
              alt={headerConfig.cafeName}
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#D8BFA3]"
            />
          ) : (
            <KahaniLogoMark className="w-8 h-8 shrink-0" />
          )}
          <span
            style={{ color: headerConfig.textColor || '#5C3A21' }}
            className="font-heading text-lg font-bold tracking-tight whitespace-nowrap"
          >
            {headerConfig.cafeName || 'KAHANI CAFE'}
          </span>
        </a>

        {/* Zone 2: Center Clean Text Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {headerConfig.navLinks.map((item) => {
            const safeHref = sanitizeSafeUrl(item.path, '/');
            const isActive = currentPath === safeHref;
            return (
              <a
                key={item.id}
                href={safeHref}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(safeHref);
                }}
                style={isActive ? { color: headerConfig.textColor || '#5C3A21' } : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-[#D9A441] after:transition-all after:duration-200 ${
                  isActive
                    ? 'after:w-full'
                    : 'text-[#30251F]/80 hover:text-[#5C3A21] after:w-0 hover:after:w-full'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick(safeCtaLink)}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#5C3A21] text-white text-sm font-medium shadow-sm hover:bg-[#D9A441] hover:text-[#30251F] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A441]"
          >
            {headerConfig.ctaText || 'Reserve a Table'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#5C3A21] hover:bg-[#D8BFA3]/30 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FFF8EF] border-t border-[#D8BFA3]/60 px-4 py-4 space-y-2 shadow-lg">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {headerConfig.navLinks.map((item) => {
              const safeHref = sanitizeSafeUrl(item.path, '/');
              return (
                <a
                  key={item.id}
                  href={safeHref}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(safeHref);
                  }}
                  className="px-3 py-3 rounded-lg text-base font-medium text-[#30251F] hover:bg-[#D8BFA3]/30 hover:text-[#5C3A21] transition-colors"
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <div className="pt-2 border-t border-[#D8BFA3]/50">
            <button
              type="button"
              onClick={() => handleLinkClick(safeCtaLink)}
              className="w-full py-3 px-4 rounded-lg bg-[#5C3A21] text-white font-medium text-sm hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
            >
              {headerConfig.ctaText || 'Reserve a Table'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
