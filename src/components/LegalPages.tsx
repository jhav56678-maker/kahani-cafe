import type { SiteConfig } from '../types/cafe.ts';
import { sanitizeSafeUrl } from '../utils/urlSafety.ts';
import { CustomSectionsRenderer } from './CustomSectionsRenderer.tsx';

interface LegalPageProps {
  type: 'privacy' | 'terms' | 'refund';
  siteConfig: SiteConfig;
  onNavigate: (path: string) => void;
}

export function LegalPage({ type, siteConfig, onNavigate }: LegalPageProps) {
  const pageData = siteConfig.pages[type];
  const paragraphs = pageData.bodyParagraph
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      {pageData.showPrimarySection && (
        <section
          style={{ backgroundColor: pageData.sectionBackground || '#FFF8EF' }}
          className="py-16 lg:py-24"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-sm font-medium text-[#5C3A21] mb-2">
              {pageData.bannerKicker || `${siteConfig.brandName} · Legal & Guest Policies`}
            </p>
            <h1
              className="font-heading font-bold text-[#30251F] tracking-tight mb-3"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)' }}
            >
              {pageData.sectionHeading}
            </h1>
            {pageData.sectionSubheading && (
              <p className="text-sm font-medium text-[#8C4A27] mb-7">
                {pageData.sectionSubheading}
              </p>
            )}

            <div className="rounded-2xl bg-white border border-[#D8BFA3]/60 p-7 sm:p-10 space-y-5 text-sm sm:text-base text-[#30251F]/85 leading-relaxed shadow-sm">
              {paragraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}

              <div className="pt-4 border-t border-[#D8BFA3]/50 text-sm text-[#30251F]/80">
                Questions? Contact{' '}
                <span className="font-medium text-[#5C3A21]">{siteConfig.email}</span> or{' '}
                <span className="font-medium text-[#5C3A21] tabular-nums">{siteConfig.phone}</span>.
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(sanitizeSafeUrl(pageData.primaryButtonLink, '/'))}
                  className="px-5 py-2.5 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
                >
                  {pageData.primaryButtonText || 'Return to Kahani Cafe Home'}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
      <CustomSectionsRenderer sections={pageData.customSections} onNavigate={onNavigate} />
    </>
  );
}
