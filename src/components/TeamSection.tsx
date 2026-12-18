import { Award, Coffee, Sparkles } from 'lucide-react';
import { CAFE_IMAGES } from '../data/cafeSeed.ts';
import type { TeamMember } from '../types/cafe.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface TeamSectionProps {
  team: TeamMember[];
  expanded?: boolean;
  onViewPage?: () => void;
  onReserveClick?: () => void;
}

export function TeamSection({
  team,
  expanded = false,
  onViewPage,
  onReserveClick,
}: TeamSectionProps) {
  return (
    <section id="team" className="py-16 lg:py-24 bg-[#FDF9F3] border-b border-[#D8BFA3]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#6B3522] mb-2">
              Hospitality &amp; Craftsmanship
            </p>
            <h2
              className="font-heading font-bold text-[#30251F] tracking-tight"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
            >
              Meet the People Behind Kahani Cafe
            </h2>
            <p className="mt-3 text-base text-[#30251F]/80">
              Every espresso pull, pastry batch, and warm welcome is guided by artisans who treat coffee and food as a shared story.
            </p>
          </div>
          {onViewPage && (
            <button
              type="button"
              onClick={onViewPage}
              className="px-5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-[#6B3522] text-sm font-medium hover:border-[#6B3522] transition-colors shrink-0 cursor-pointer"
            >
              Meet Our Full Team
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {team.map((member) => (
            <article
              key={member.id}
              className="rounded-2xl bg-white border border-[#D8BFA3]/60 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#D8BFA3]/30">
                <ResilientImage
                  src={member.image}
                  alt={`${member.name}, ${member.role} at Kahani Cafe`}
                  objectPosition={member.imagePosition}
                  imageScale={1.85}
                  className="w-full h-full object-cover"
                  fallbackLabel={member.name}
                />
              </div>

              <div className="p-7 flex-1 flex flex-col">
                <p className="text-xs font-medium text-[#6B3522] mb-1">
                  {member.role} · {member.experience}
                </p>
                <h3 className="font-heading text-xl font-bold text-[#30251F]">
                  {member.name}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#30251F]/80 leading-relaxed flex-1">
                  {member.bio}
                </p>
                <div className="mt-5 pt-4 border-t border-[#D8BFA3]/50">
                  <p className="text-xs font-medium text-[#5C3A21]">
                    {member.achievements}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {expanded && (
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-10 rounded-2xl bg-[#FFF8EF] border border-[#D8BFA3]/70">
            <div className="lg:col-span-5 aspect-[4/3] rounded-xl overflow-hidden border border-[#D8BFA3]/60">
              <ResilientImage
                src={CAFE_IMAGES.founders}
                alt="Kahani Cafe leadership team standing together behind the espresso bar"
                className="w-full h-full object-cover"
                fallbackLabel="Kahani Cafe Leadership"
              />
            </div>
            <div className="lg:col-span-7 space-y-5">
              <h3 className="font-heading text-2xl font-bold text-[#30251F]">
                A Shared Culture of Precision &amp; Warmth
              </h3>
              <p className="text-base text-[#30251F]/85 leading-relaxed">
                Together, Maya, Rohan, and Chef Chloe mentor a dedicated team of baristas, bakers, and table hosts. Every morning starts with an espresso tasting dial-in and pastry quality check before the doors open.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-white border border-[#D8BFA3]/60">
                  <Coffee className="w-5 h-5 text-[#5C3A21] mb-2" />
                  <p className="font-heading text-sm font-bold text-[#30251F]">Daily Dial-In</p>
                  <p className="text-xs text-[#30251F]/75 mt-1">Grind &amp; extraction calibrated each morning.</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#D8BFA3]/60">
                  <Award className="w-5 h-5 text-[#5C3A21] mb-2" />
                  <p className="font-heading text-sm font-bold text-[#30251F]">Scratch Kitchen</p>
                  <p className="text-xs text-[#30251F]/75 mt-1">Fresh batters, doughs, and sauces prepared daily.</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#D8BFA3]/60">
                  <Sparkles className="w-5 h-5 text-[#5C3A21] mb-2" />
                  <p className="font-heading text-sm font-bold text-[#30251F]">Warm Hosting</p>
                  <p className="text-xs text-[#30251F]/75 mt-1">Tailored celebrations and group dining care.</p>
                </div>
              </div>
              {onReserveClick && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onReserveClick}
                    className="px-7 py-3 rounded-lg bg-[#5C3A21] text-white text-sm font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
                  >
                    Visit Us &amp; Reserve a Table
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
