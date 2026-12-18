import type { CustomPageSection } from '../types/cafe.ts';
import { isExternalHttpUrl, sanitizeSafeUrl } from '../utils/urlSafety.ts';
import { ResilientImage } from './ResilientImage.tsx';

export function CustomSectionsRenderer({
  sections,
  onNavigate,
}: {
  sections: CustomPageSection[];
  onNavigate: (path: string) => void;
}) {
  const visibleSections = sections.filter((s) => s.visible);
  if (visibleSections.length === 0) return null;

  return (
    <>
      {visibleSections.map((sec) => {
        const safeLink = sanitizeSafeUrl(sec.buttonLink, '/');
        const external = isExternalHttpUrl(safeLink);

        return (
          <section
            key={sec.id}
            style={{ backgroundColor: sec.backgroundColor || '#FFF8EF' }}
            className="py-16 lg:py-20 border-y border-[#D8BFA3]/40"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {sec.image && (
                  <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-[#D8BFA3]/60 shadow-md bg-[#30251F]">
                    <ResilientImage
                      src={sec.image}
                      alt={sec.heading}
                      className="w-full h-full object-cover"
                      fallbackLabel={sec.heading}
                    />
                  </div>
                )}

                <div className={`${sec.image ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
                  {sec.subheading && (
                    <p className="text-sm font-medium text-[#8C4A27]">{sec.subheading}</p>
                  )}
                  <h2
                    className="font-heading font-bold text-[#30251F] tracking-tight"
                    style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
                  >
                    {sec.heading}
                  </h2>
                  {sec.paragraph && (
                    <p className="text-base text-[#30251F]/85 leading-relaxed whitespace-pre-line">
                      {sec.paragraph}
                    </p>
                  )}
                  {sec.buttonText && (
                    <div className="pt-2">
                      {external ? (
                        <a
                          href={safeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-6 py-3 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors"
                        >
                          {sec.buttonText}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate(safeLink)}
                          className="inline-flex items-center px-6 py-3 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
                        >
                          {sec.buttonText}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
