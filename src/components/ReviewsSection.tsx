import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import type { ReviewsConfig } from '../types/cafe.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ReviewsSectionProps {
  reviewsConfig: ReviewsConfig;
  showAllGrid?: boolean;
  onViewAll?: () => void;
  onReserveClick?: () => void;
}

export function ReviewsSection({
  reviewsConfig,
  showAllGrid = false,
  onViewAll,
  onReserveClick,
}: ReviewsSectionProps) {
  const reviews = reviewsConfig.items;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || showAllGrid || reviews.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % reviews.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, showAllGrid, reviews.length]);

  if (reviews.length === 0) return null;

  const safeIndex = activeIndex >= reviews.length ? 0 : activeIndex;
  const visibleReviews = showAllGrid
    ? reviews
    : reviews.length <= 3
      ? reviews
      : [
          reviews[safeIndex],
          reviews[(safeIndex + 1) % reviews.length],
          reviews[(safeIndex + 2) % reviews.length],
        ];

  return (
    <section
      id="reviews"
      style={{ backgroundColor: reviewsConfig.backgroundColor || '#FAF0E4' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="py-16 lg:py-24 border-y border-[#D8BFA3]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-sm font-medium text-[#8C4A27] mb-2">
              {reviewsConfig.eyebrow}
            </p>
            <h2
              className="font-heading font-bold text-[#30251F] tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
            >
              {reviewsConfig.heading}
            </h2>
            <p className="mt-3 text-base text-[#30251F]/80 max-w-2xl">
              {reviewsConfig.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onViewAll && !showAllGrid && (
              <button
                type="button"
                onClick={onViewAll}
                className="px-4 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-[#5C3A21] text-sm font-medium hover:border-[#5C3A21] transition-colors cursor-pointer"
              >
                View All Reviews
              </button>
            )}
            {!showAllGrid && reviews.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous customer review"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length)
                  }
                  className="w-11 h-11 rounded-lg bg-white border border-[#D8BFA3] text-[#5C3A21] flex items-center justify-center hover:bg-[#5C3A21] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next customer review"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % reviews.length)}
                  className="w-11 h-11 rounded-lg bg-white border border-[#D8BFA3] text-[#5C3A21] flex items-center justify-center hover:bg-[#5C3A21] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={`grid grid-cols-1 ${showAllGrid ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-3'} gap-7`}>
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between p-8 rounded-2xl bg-white border border-[#D8BFA3]/60 shadow-sm transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: Math.max(1, Math.min(5, review.rating)) }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 text-[#D9A441] fill-[#D9A441]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#D8BFA3]" aria-hidden="true" />
                </div>

                <p className="text-base text-[#30251F]/85 leading-relaxed">
                  &ldquo;{review.feedback}&rdquo;
                </p>

                <p className="mt-4 text-xs font-medium text-[#5C3A21]">
                  Favourite Order: {review.orderedItem}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[#D8BFA3]/40 flex items-center gap-3.5">
                {review.avatarImage ? (
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-[#D8BFA3] shrink-0">
                    <ResilientImage
                      src={review.avatarImage}
                      alt={review.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={review.initials}
                    />
                  </div>
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#5C3A21] text-[#FFF8EF] font-heading text-sm font-bold flex items-center justify-center shrink-0">
                    {review.initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-heading text-sm font-bold text-[#30251F] truncate">
                    {review.name}
                  </p>
                  <p className="text-xs text-[#5C3A21]/80 truncate">{review.context}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {!showAllGrid ? (
          <div className="mt-6 flex items-center justify-center gap-2">
            {reviews.map((rev, idx) => (
              <button
                key={rev.id}
                type="button"
                aria-label={`View review from ${rev.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-7 bg-[#5C3A21]' : 'w-2 bg-[#D8BFA3]'
                }`}
              />
            ))}
          </div>
        ) : (
          onReserveClick && (
            <div className="mt-12 p-8 rounded-2xl bg-[#5C3A21] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-heading text-xl sm:text-2xl font-bold">
                  Come Experience Kahani Cafe Yourself
                </h3>
                <p className="mt-1 text-sm sm:text-base text-[#FFF8EF]/80">
                  Book your table online and enjoy freshly roasted coffee, warm plates, and desserts.
                </p>
              </div>
              <button
                type="button"
                onClick={onReserveClick}
                className="px-7 py-3.5 rounded-lg bg-[#D9A441] text-[#30251F] font-semibold text-sm sm:text-base hover:bg-white transition-colors shrink-0 cursor-pointer"
              >
                Book Your Table
              </button>
            </div>
          )
        )}
      </div>
    </section>
  );
}
