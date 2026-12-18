import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { VideoConfig } from '../types/cafe.ts';
import { sanitizeSafeUrl } from '../utils/urlSafety.ts';

export function VideoExperience({
  videoConfig,
  onViewPage,
  expanded = false,
  cinemaMode = false,
}: {
  videoConfig: VideoConfig;
  onViewPage?: () => void;
  expanded?: boolean;
  cinemaMode?: boolean;
}) {
  const chapters = videoConfig.chapters;
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const safeIndex = activeIndex >= chapters.length ? 0 : activeIndex;
  const chapter = chapters[safeIndex];
  const hasDirectVideo = Boolean(chapter?.videoUrl && chapter.videoUrl.trim());

  useEffect(() => {
    if (!chapter) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = chapter.image;
    img.onload = () => {
      imgRef.current = img;
    };
  }, [chapter]);

  useEffect(() => {
    if (!chapter || hasDirectVideo) return;
    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      let nextProg = progress;
      if (playing) {
        nextProg = progress + dt / Math.max(4, chapter.durationSec || 12);
        if (nextProg >= 1) {
          const nextChapter = (safeIndex + 1) % chapters.length;
          setActiveIndex(nextChapter);
          setProgress(0);
          return;
        }
        setProgress(nextProg);
      }

      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (canvas && img && img.complete && img.naturalWidth > 0) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const scale = 1.04 + nextProg * 0.08;
          const drawW = w * scale;
          const drawH = h * scale;
          const offsetX = -((drawW - w) * (0.3 + nextProg * 0.4));
          const offsetY = -((drawH - h) * 0.5);

          ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, 'rgba(48, 37, 31, 0.15)');
          grad.addColorStop(0.65, 'rgba(48, 37, 31, 0.25)');
          grad.addColorStop(1, 'rgba(48, 37, 31, 0.82)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
      }

      if (playing) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [playing, progress, safeIndex, chapter, chapters.length, hasDirectVideo]);

  if (!chapter) return null;

  return (
    <section
      id="experience"
      className={`py-16 lg:py-24 ${
        cinemaMode ? 'bg-[#1B1410] text-[#FFF8EF]' : 'bg-[#FFF8EF] text-[#30251F]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className={`text-sm font-medium mb-2 ${cinemaMode ? 'text-[#D9A441]' : 'text-[#5C3A21]'}`}>
            {videoConfig.eyebrow}
          </p>
          <h2
            className={`font-heading font-bold tracking-tight ${cinemaMode ? 'text-white' : 'text-[#30251F]'}`}
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            {videoConfig.heading}
          </h2>
          <p className={`mt-3 text-base ${cinemaMode ? 'text-[#FFF8EF]/80' : 'text-[#30251F]/80'}`}>
            {videoConfig.subtitle}
          </p>
          {onViewPage && (
            <div className="mt-5">
              <button
                type="button"
                onClick={onViewPage}
                className="px-5 py-2.5 rounded-lg bg-white border border-[#D8BFA3] text-[#5C3A21] text-sm font-medium hover:border-[#5C3A21] transition-colors cursor-pointer"
              >
                Open Video Experience Page
              </button>
            </div>
          )}
        </div>

        {/* Centered Video Reel Player */}
        <div className="relative rounded-2xl overflow-hidden shadow-xl border border-[#D8BFA3] bg-[#30251F]">
          <div className="relative aspect-video w-full">
            {hasDirectVideo ? (
              <video
                src={sanitizeSafeUrl(chapter.videoUrl, '')}
                poster={chapter.image}
                controls
                muted={muted}
                autoPlay={playing}
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <img
                  src={chapter.image}
                  alt={chapter.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  width={1280}
                  height={720}
                  className="relative z-10 w-full h-full block"
                />
              </>
            )}

            {!playing && !hasDirectVideo && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#30251F]/35 px-4 text-center">
                <button
                  type="button"
                  aria-label="Play Kahani Cafe experience reel"
                  onClick={() => setPlaying(true)}
                  className="w-20 h-20 rounded-full bg-[#D9A441] text-[#30251F] flex items-center justify-center shadow-lg hover:scale-105 hover:bg-white transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <Play className="w-8 h-8 ml-1 fill-current" />
                </button>
                <p className="mt-4 font-heading text-lg sm:text-xl font-bold text-white">
                  {chapter.title}
                </p>
                <p className="mt-1 text-sm text-white/85 max-w-md">{chapter.subtitle}</p>
              </div>
            )}

            {!hasDirectVideo && (
              <div className="absolute bottom-0 inset-x-0 z-30 p-4 sm:p-5 bg-gradient-to-t from-[#30251F]/95 via-[#30251F]/65 to-transparent text-white">
                <div className="flex items-center justify-between gap-4 mb-2.5">
                  <div className="min-w-0">
                    <p className="font-heading text-sm sm:text-base font-semibold truncate">
                      {chapter.title}
                    </p>
                    <p className="text-xs text-white/75 truncate">{chapter.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={playing ? 'Pause video reel' : 'Play video reel'}
                      onClick={() => setPlaying((p) => !p)}
                      className="w-9 h-9 rounded-lg bg-white/15 hover:bg-[#D9A441] hover:text-[#30251F] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      aria-label="Restart chapter"
                      onClick={() => {
                        setProgress(0);
                        setPlaying(true);
                      }}
                      className="w-9 h-9 rounded-lg bg-white/15 hover:bg-[#D9A441] hover:text-[#30251F] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={muted ? 'Unmute ambient note' : 'Mute ambient note'}
                      onClick={() => setMuted((m) => !m)}
                      className="w-9 h-9 rounded-lg bg-white/15 hover:bg-[#D9A441] hover:text-[#30251F] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full bg-[#D9A441] transition-all duration-100"
                    style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Video Chapter Switcher */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {chapters.map((item, idx) => {
            const active = idx === safeIndex;
            const buttonStyles = cinemaMode
              ? active
                ? 'bg-[#D9A441] text-[#30251F] border-[#D9A441]'
                : 'bg-[#261C17] text-[#FFF8EF] border-white/15 hover:border-[#D9A441]'
              : active
                ? 'bg-[#5C3A21] text-white border-[#5C3A21]'
                : 'bg-white text-[#30251F] border-[#D8BFA3]/60 hover:border-[#5C3A21]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setProgress(0);
                  setPlaying(true);
                }}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${buttonStyles}`}
              >
                <p className="text-xs font-medium opacity-75 tabular-nums">0{idx + 1}.</p>
                <p className="font-heading text-xs sm:text-sm font-semibold mt-0.5 line-clamp-2">
                  {item.title}
                </p>
              </button>
            );
          })}
        </div>

        {expanded && (
          <div
            className={`mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t ${
              cinemaMode ? 'border-white/15' : 'border-[#D8BFA3]/60'
            }`}
          >
            <div
              className={`p-7 rounded-2xl border ${
                cinemaMode ? 'bg-[#261C17] border-white/15' : 'bg-white border-[#D8BFA3]/60'
              }`}
            >
              <p className={`text-xs font-medium ${cinemaMode ? 'text-[#D9A441]' : 'text-[#5C3A21]'}`}>
                Chapter 01 &amp; 02
              </p>
              <h3 className={`font-heading text-lg font-bold mt-1 ${cinemaMode ? 'text-white' : 'text-[#30251F]'}`}>
                Architecture &amp; Espresso Bar
              </h3>
              <p className={`mt-2.5 text-sm leading-relaxed ${cinemaMode ? 'text-[#FFF8EF]/80' : 'text-[#30251F]/80'}`}>
                Floor-to-ceiling daylight, walnut dining tables, and our gleaming brass espresso counter set the calm pace for every morning pull.
              </p>
            </div>
            <div
              className={`p-7 rounded-2xl border ${
                cinemaMode ? 'bg-[#261C17] border-white/15' : 'bg-white border-[#D8BFA3]/60'
              }`}
            >
              <p className={`text-xs font-medium ${cinemaMode ? 'text-[#D9A441]' : 'text-[#5C3A21]'}`}>
                Chapter 03 &amp; 04
              </p>
              <h3 className={`font-heading text-lg font-bold mt-1 ${cinemaMode ? 'text-white' : 'text-[#30251F]'}`}>
                Wood-Fired Hearth &amp; Patisserie
              </h3>
              <p className={`mt-2.5 text-sm leading-relaxed ${cinemaMode ? 'text-[#FFF8EF]/80' : 'text-[#30251F]/80'}`}>
                Watch 48-hour sourdough blister in our stone oven while our pastry bench finishes warm Belgian chocolate brownies and berry waffles.
              </p>
            </div>
            <div
              className={`p-7 rounded-2xl border ${
                cinemaMode ? 'bg-[#261C17] border-white/15' : 'bg-white border-[#D8BFA3]/60'
              }`}
            >
              <p className={`text-xs font-medium ${cinemaMode ? 'text-[#D9A441]' : 'text-[#5C3A21]'}`}>
                Chapter 05
              </p>
              <h3 className={`font-heading text-lg font-bold mt-1 ${cinemaMode ? 'text-white' : 'text-[#30251F]'}`}>
                Hospitality &amp; Guest Celebrations
              </h3>
              <p className={`mt-2.5 text-sm leading-relaxed ${cinemaMode ? 'text-[#FFF8EF]/80' : 'text-[#30251F]/80'}`}>
                Our team welcomes solo readers, remote creators, and milestone family dinners with attentive table service from dawn till late evening.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
