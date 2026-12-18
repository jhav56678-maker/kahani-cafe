import { useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { GalleryCategory, GalleryConfig } from '../types/cafe.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface GallerySectionProps {
  galleryConfig: GalleryConfig;
  enableFilter?: boolean;
  onViewAll?: () => void;
}

export function GallerySection({
  galleryConfig,
  enableFilter = false,
  onViewAll,
}: GallerySectionProps) {
  const [filter, setFilter] = useState<'All' | GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const exhibitionDark = galleryConfig.exhibitionDark;
  const visibleItems =
    filter === 'All'
      ? galleryConfig.items
      : galleryConfig.items.filter((g) => g.category === filter);

  const activePhoto = lightboxIndex !== null ? visibleItems[lightboxIndex] : null;

  return (
    <section
      id="gallery"
      className={`py-16 lg:py-24 ${
        exhibitionDark ? 'bg-[#231A15] text-white' : 'bg-[#FFF8EF] text-[#30251F]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className={`text-sm font-medium mb-2 ${exhibitionDark ? 'text-[#D9A441]' : 'text-[#5C3A21]'}`}>
              {galleryConfig.eyebrow}
            </p>
            <h2
              className={`font-heading font-bold tracking-tight ${exhibitionDark ? 'text-white' : 'text-[#30251F]'}`}
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
            >
              {galleryConfig.heading}
            </h2>
          </div>

          {onViewAll && !enableFilter && (
            <button
              type="button"
              onClick={onViewAll}
              className="px-5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-[#5C3A21] text-sm font-medium hover:border-[#5C3A21] transition-colors shrink-0 cursor-pointer"
            >
              Open Full Gallery
            </button>
          )}

          {enableFilter && (
            <div
              className={`flex flex-wrap items-center gap-2 p-1 rounded-xl border ${
                exhibitionDark
                  ? 'bg-[#30251F] border-white/15'
                  : 'bg-white border-[#D8BFA3]/60'
              }`}
            >
              {(['All', 'Interior', 'Coffee', 'Food & Desserts', 'Moments'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setFilter(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filter === cat
                      ? 'bg-[#D9A441] text-[#30251F]'
                      : exhibitionDark
                        ? 'text-white/80 hover:text-white'
                        : 'text-[#30251F]/80 hover:text-[#5C3A21]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3-Column Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#30251F] border border-[#D8BFA3]/60 shadow-sm text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A441]"
            >
              <ResilientImage
                src={item.src}
                alt={item.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                fallbackLabel={item.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#30251F]/85 via-[#30251F]/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                <div>
                  <p className="text-xs text-[#D9A441] font-medium">{item.category}</p>
                  <p className="font-heading text-base font-bold mt-0.5">{item.title}</p>
                </div>
                <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 group-hover:bg-[#D9A441] group-hover:text-[#30251F] transition-colors">
                  <Expand className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-[#30251F]/92 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close gallery lightbox"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-[#D9A441] hover:text-[#30251F] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            aria-label="Previous photo"
            onClick={() =>
              setLightboxIndex((lightboxIndex - 1 + visibleItems.length) % visibleItems.length)
            }
            className="hidden sm:flex w-12 h-12 rounded-full bg-white/15 text-white hover:bg-[#D9A441] hover:text-[#30251F] items-center justify-center mr-4 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="max-w-4xl w-full bg-[#30251F] rounded-2xl overflow-hidden border border-[#D8BFA3]/30 shadow-2xl">
            <div className="aspect-[16/10] w-full bg-black">
              <ResilientImage
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="w-full h-full object-contain"
                fallbackLabel={activePhoto.title}
              />
            </div>
            <div className="p-5 flex items-center justify-between gap-4 text-white bg-[#30251F]">
              <div>
                <p className="text-xs text-[#D9A441]">{activePhoto.category}</p>
                <p className="font-heading text-lg font-bold">{activePhoto.title}</p>
              </div>
              <p className="text-xs text-white/75 tabular-nums">
                {lightboxIndex + 1} / {visibleItems.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Next photo"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleItems.length)}
            className="hidden sm:flex w-12 h-12 rounded-full bg-white/15 text-white hover:bg-[#D9A441] hover:text-[#30251F] items-center justify-center ml-4 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </section>
  );
}
