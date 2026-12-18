import {
  Armchair,
  Award,
  Clock,
  Coffee,
  Flame,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type { AboutConfig, WhyChooseConfig, WhyChoosePillar } from '../types/cafe.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface AboutSectionProps {
  city: string;
  aboutConfig: AboutConfig;
  expanded?: boolean;
  onLearnMore?: () => void;
  onReserveClick?: () => void;
}

const TRUST_HIGHLIGHTS = [
  { icon: Coffee, title: 'Fresh Coffee', subtitle: 'Small-batch 100% Arabica roasted weekly' },
  { icon: UtensilsCrossed, title: 'Quality Food', subtitle: 'Wood-fired sourdough & freshly made plates' },
  { icon: Armchair, title: 'Cozy Ambience', subtitle: 'Sunlit walnut tables & warm acoustics' },
  { icon: HeartHandshake, title: 'Friendly Service', subtitle: 'Attentive hospitality every visit' },
];

const ICON_MAP: Record<WhyChoosePillar['iconName'], typeof Coffee> = {
  Leaf,
  Coffee,
  Award,
  Armchair,
  ShieldCheck,
  HeartHandshake,
  Flame,
  Sparkles,
};

export function TrustStrip() {
  return (
    <section aria-label="Kahani Cafe Highlights" className="bg-[#5C3A21] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {TRUST_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 text-[#D9A441] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-heading text-base font-bold text-white">
                    {item.title}
                  </p>
                  <p className="text-xs sm:text-sm text-[#FFF8EF]/80 leading-snug">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function AboutSection({
  city,
  aboutConfig,
  expanded = false,
  onLearnMore,
  onReserveClick,
}: AboutSectionProps) {
  return (
    <div id="about" className="bg-[#FFF8EF]">
      {/* Primary Story Split */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 min-h-[380px] lg:min-h-[520px]">
              <div className="w-full h-full rounded-2xl overflow-hidden border border-[#D8BFA3] shadow-xl bg-[#30251F]">
                <ResilientImage
                  src={aboutConfig.primaryImage}
                  alt={`Warm sunlit interior of Kahani Cafe in ${city}`}
                  className="w-full h-full object-cover"
                  fallbackLabel="Kahani Cafe Interior"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#5C3A21] mb-2">
                {aboutConfig.eyebrow} · Best Cafe in {city}
              </p>
              <h2
                className="font-heading font-bold text-[#30251F] tracking-tight leading-tight"
                style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
              >
                {aboutConfig.heading}
              </h2>

              <p className="mt-5 text-base sm:text-lg text-[#30251F]/85 leading-relaxed">
                {aboutConfig.introParagraph}
              </p>

              <p className="mt-4 text-base text-[#30251F]/80 leading-relaxed">
                {aboutConfig.storyParagraph}
              </p>

              {expanded && aboutConfig.expandedParagraph && (
                <p className="mt-4 text-base text-[#30251F]/80 leading-relaxed">
                  {aboutConfig.expandedParagraph}
                </p>
              )}

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6 border-t border-[#D8BFA3]/60">
                <div className="p-6 rounded-xl bg-white border border-[#D8BFA3]/60 shadow-xs">
                  <h3 className="font-heading text-lg font-bold text-[#5C3A21]">
                    {aboutConfig.missionTitle}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#30251F]/80 leading-relaxed">
                    {aboutConfig.missionText}
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-white border border-[#D8BFA3]/60 shadow-xs">
                  <h3 className="font-heading text-lg font-bold text-[#5C3A21]">
                    {aboutConfig.visionTitle}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#30251F]/80 leading-relaxed">
                    {aboutConfig.visionText}
                  </p>
                </div>
              </div>

              {onLearnMore && !expanded && (
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={onLearnMore}
                    className="px-7 py-3.5 rounded-lg bg-[#5C3A21] text-white text-sm font-medium shadow-sm hover:bg-[#D9A441] hover:text-[#30251F] transition-colors duration-200 cursor-pointer"
                  >
                    Learn More
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Expanded About Chapters when on /about page */}
      {expanded && (
        <>
          <section className="py-16 lg:py-24 bg-[#3E2514] text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <p className="text-sm font-medium text-[#D9A441]">
                    {aboutConfig.craftEyebrow}
                  </p>
                  <h2
                    className="font-heading font-bold text-white tracking-tight"
                    style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
                  >
                    {aboutConfig.craftHeading}
                  </h2>
                  <p className="text-base text-[#FFF8EF]/85 leading-relaxed">
                    {aboutConfig.craftParagraph1}
                  </p>
                  <p className="text-base text-[#FFF8EF]/85 leading-relaxed">
                    {aboutConfig.craftParagraph2}
                  </p>
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15">
                    <div>
                      <p className="font-heading text-2xl font-bold text-[#D9A441] tabular-nums">
                        100%
                      </p>
                      <p className="text-xs text-[#FFF8EF]/75 mt-0.5">Single-Origin Arabica</p>
                    </div>
                    <div>
                      <p className="font-heading text-2xl font-bold text-[#D9A441] tabular-nums">
                        19+
                      </p>
                      <p className="text-xs text-[#FFF8EF]/75 mt-0.5">Signature Menu Creations</p>
                    </div>
                    <div>
                      <p className="font-heading text-2xl font-bold text-[#D9A441] tabular-nums">
                        48 hr
                      </p>
                      <p className="text-xs text-[#FFF8EF]/75 mt-0.5">Slow Sourdough Rise</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-5">
                  <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#D8BFA3]/60 shadow-md">
                    <ResilientImage
                      src={aboutConfig.craftImage1}
                      alt="Single-origin double espresso pull at Kahani Cafe"
                      className="w-full h-full object-cover"
                      fallbackLabel="Espresso Craft"
                    />
                  </div>
                  <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#D8BFA3]/60 shadow-md mt-8">
                    <ResilientImage
                      src={aboutConfig.craftImage2}
                      alt="Wood-fired sourdough pizza served warm at Kahani Cafe"
                      className="w-full h-full object-cover"
                      fallbackLabel="Wood-Fired Kitchen"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="py-16 lg:py-24 bg-[#FFF8EF]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-12">
                <p className="text-sm font-medium text-[#5C3A21] mb-2">Daily Rhythm</p>
                <h2
                  className="font-heading font-bold text-[#30251F] tracking-tight"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
                >
                  {aboutConfig.rhythmHeading}
                </h2>
                <p className="mt-3 text-base text-[#30251F]/80">
                  {aboutConfig.rhythmSubheading}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {aboutConfig.dailyRhythm.map((slot) => (
                  <div
                    key={slot.id}
                    className="p-7 rounded-2xl bg-white border border-[#D8BFA3]/60 shadow-xs"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-[#5C3A21] mb-2">
                      <Clock className="w-4 h-4 text-[#D9A441]" />
                      <span className="tabular-nums">{slot.time}</span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-[#30251F]">{slot.title}</h3>
                    <p className="mt-2.5 text-sm sm:text-base text-[#30251F]/80 leading-relaxed">
                      {slot.detail}
                    </p>
                  </div>
                ))}
              </div>

              {onReserveClick && (
                <div className="mt-10 p-8 rounded-2xl bg-[#5C3A21] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div>
                    <h3 className="font-heading text-xl sm:text-2xl font-bold">
                      Ready to Write Your Next Cafe Story?
                    </h3>
                    <p className="mt-1 text-sm sm:text-base text-[#FFF8EF]/80">
                      Reserve your favourite corner table for coffee, brunch, or dinner in {city}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onReserveClick}
                    className="px-7 py-3.5 rounded-lg bg-[#D9A441] text-[#30251F] font-semibold text-sm sm:text-base hover:bg-white transition-colors shrink-0 cursor-pointer"
                  >
                    Reserve Your Table
                  </button>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export function WhyChooseUsSection({
  whyConfig,
  onViewPage,
  expanded = false,
}: {
  whyConfig: WhyChooseConfig;
  onViewPage?: () => void;
  expanded?: boolean;
}) {
  return (
    <section
      style={{ backgroundColor: whyConfig.backgroundColor || '#F5F7F3' }}
      className="py-16 lg:py-24 border-b border-[#D2DBD0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#2E3B30] mb-2">
              {whyConfig.eyebrow}
            </p>
            <h2
              className="font-heading font-bold text-[#1E261F] tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
            >
              {whyConfig.heading}
            </h2>
            <p className="mt-3 text-base text-[#2E3B30]/85">{whyConfig.subtitle}</p>
          </div>
          {onViewPage && (
            <button
              type="button"
              onClick={onViewPage}
              className="px-5 py-2.5 rounded-lg bg-white border border-[#B8C6B5] text-[#2E3B30] text-sm font-medium hover:border-[#2E3B30] transition-colors shrink-0 cursor-pointer"
            >
              Explore Our Standards
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {whyConfig.pillars.map((feature) => {
            const Icon = ICON_MAP[feature.iconName] || Sparkles;
            return (
              <div
                key={feature.id}
                className="p-8 rounded-2xl bg-white border border-[#D2DBD0] hover:border-[#2E3B30]/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-[#2E3B30] text-[#E5B85B] flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#1E261F]">{feature.title}</h3>
                <p className="mt-3 text-sm sm:text-base text-[#2E3B30]/85 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {expanded && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 pt-10 border-t border-[#D2DBD0]">
            <div className="p-8 rounded-2xl bg-white border border-[#D2DBD0]">
              <div className="flex items-center gap-2.5 text-[#2E3B30] mb-3">
                <Flame className="w-5 h-5 text-[#B8862D]" />
                <h3 className="font-heading text-xl font-bold text-[#1E261F]">
                  {whyConfig.callout1Title}
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[#2E3B30]/85 leading-relaxed">
                {whyConfig.callout1Text}
              </p>
            </div>
            <div className="p-8 rounded-2xl bg-white border border-[#D2DBD0]">
              <div className="flex items-center gap-2.5 text-[#2E3B30] mb-3">
                <Sparkles className="w-5 h-5 text-[#B8862D]" />
                <h3 className="font-heading text-xl font-bold text-[#1E261F]">
                  {whyConfig.callout2Title}
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[#2E3B30]/85 leading-relaxed">
                {whyConfig.callout2Text}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
