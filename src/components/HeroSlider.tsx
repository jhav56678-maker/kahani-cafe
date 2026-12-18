import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import type { HeroConfig } from '../types/cafe.ts';
import { sanitizeSafeUrl } from '../utils/urlSafety.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface HeroSliderProps {
  heroConfig: HeroConfig;
  address: string;
  weekdayHours: string;
  onNavigate: (path: string) => void;
}

export function HeroSlider({
  heroConfig,
  address,
  weekdayHours,
  onNavigate,
}: HeroSliderProps) {
  const slides = heroConfig.slides;
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const ms = Math.max(2, heroConfig.autoSlideSeconds || 5) * 1000;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [slides.length, heroConfig.autoSlideSeconds]);

  const safeSlideIndex = activeSlide >= slides.length ? 0 : activeSlide;

  return (
    <section
      style={{ backgroundColor: heroConfig.backgroundColor || '#FFF8EF' }}
      className="relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Column: Generous Editorial Copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm sm:text-base font-medium text-[#5C3A21] tracking-wide mb-4">
              {heroConfig.eyebrow}
            </p>

            <h1
              className="font-heading font-bold text-[#30251F] tracking-tight leading-[1.1] max-w-2xl"
              style={{ fontSize: 'clamp(2.5rem, 4.5vw, 4rem)', textWrap: 'balance' }}
            >
              {heroConfig.heading}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#30251F]/85 leading-relaxed max-w-xl">
              {heroConfig.subheading}
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate(sanitizeSafeUrl(heroConfig.primaryCtaLink, '/menu'))}
                className="px-8 py-4 rounded-lg bg-[#5C3A21] text-white font-medium text-base shadow-md hover:bg-[#3E2514] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A441]"
              >
                {heroConfig.primaryCtaText || 'Explore Our Menu'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(sanitizeSafeUrl(heroConfig.secondaryCtaLink, '/reserve'))}
                className="px-8 py-4 rounded-lg bg-[#D9A441] text-[#30251F] font-semibold text-base shadow-sm hover:bg-[#c89330] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C3A21]"
              >
                {heroConfig.secondaryCtaText || 'Book Your Table'}
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-[#D8BFA3]/60 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#30251F]/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#5C3A21] shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#5C3A21] shrink-0 mt-0.5" />
                <span>{weekdayHours}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Large Slider + Subtle Coffee Accents */}
          <div className="lg:col-span-6 relative min-h-[380px] sm:min-h-[460px] lg:min-h-[560px]">
            <svg
              viewBox="0 0 64 64"
              className="hidden lg:block absolute -top-5 -right-4 w-14 h-14 z-10 animate-float-slow pointer-events-none drop-shadow-sm"
              aria-hidden="true"
            >
              <ellipse cx="32" cy="32" rx="18" ry="24" transform="rotate(-22 32 32)" fill="#5C3A21" />
              <path
                d="M24 14C30 24 27 38 38 49"
                stroke="#D8BFA3"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <svg
              viewBox="0 0 48 48"
              className="hidden lg:block absolute -bottom-4 -left-5 w-12 h-12 z-10 animate-steam pointer-events-none"
              aria-hidden="true"
            >
              <path d="M16 38C16 28 22 24 20 12" stroke="#D9A441" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <path d="M28 40C28 30 34 25 32 14" stroke="#5C3A21" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>

            <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-xl border border-[#D8BFA3]/60 bg-[#30251F]">
              {slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    idx === safeSlideIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <ResilientImage
                    src={slide.src}
                    alt={slide.alt}
                    className="w-full h-full object-cover"
                    fallbackLabel={slide.caption}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#30251F]/90 via-[#30251F]/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-28 text-white">
                    <p className="font-heading text-lg sm:text-xl font-bold tracking-tight">
                      {slide.caption}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-[#FFF8EF]/85 leading-relaxed">
                      {slide.detail}
                    </p>
                  </div>
                </div>
              ))}

              {slides.length > 1 && (
                <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous hero slide"
                    onClick={() =>
                      setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    className="w-11 h-11 rounded-full bg-white/90 text-[#30251F] flex items-center justify-center hover:bg-[#D9A441] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next hero slide"
                    onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                    className="w-11 h-11 rounded-full bg-white/90 text-[#30251F] flex items-center justify-center hover:bg-[#D9A441] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            {slides.length > 1 && (
              <div className="mt-3 flex items-center justify-end gap-2">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`View slide ${idx + 1}: ${slide.caption}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === safeSlideIndex ? 'w-8 bg-[#5C3A21]' : 'w-3 bg-[#D8BFA3]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
