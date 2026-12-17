import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Heart,
  ImagePlus,
  Music,
  Pause,
  Play,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { GiftConfig, PhotoMemory } from '../types/gift';
import { audioEngine } from '../utils/audioEngine';
import { createMemoryDataUrl } from '../utils/proceduralArt';

interface MemoriesViewProps {
  config: GiftConfig;
  isMuted?: boolean;
  isMemoryTunePlaying?: boolean;
  onToggleMemoryTune?: () => void;
  onAddMemory: (memory: PhotoMemory) => void;
  onBackToBoxes: () => void;
  onNextSection: () => void;
}

/**
 * Animated curved SVG arrow connecting one memory card to the next on the copy page.
 * `direction`: 'ltr' sweeps from left card to right card; 'rtl' sweeps from right card to left card.
 */
const AnimatedTimelineArrow: React.FC<{
  direction: 'ltr' | 'rtl';
  index: number;
}> = ({ direction, index }) => {
  const markerId = `arrowhead-${index}`;
  const pathD =
    direction === 'ltr'
      ? 'M 36 10 C 120 10, 140 66, 224 66'
      : 'M 224 10 C 140 10, 120 66, 36 66';

  return (
    <div className="flex flex-col items-center justify-center py-1 select-none pointer-events-none" aria-hidden="true">
      {/* Desktop diagonal sweeping arrow */}
      <svg
        viewBox="0 0 260 78"
        className="hidden md:block w-64 h-16 overflow-visible"
        fill="none"
      >
        <defs>
          <marker
            id={markerId}
            markerWidth="9"
            markerHeight="9"
            refX="7"
            refY="4.5"
            orient="auto"
          >
            <path
              d="M 0 1 L 8 4.5 L 0 8 z"
              fill="#FF5C97"
            />
          </marker>
        </defs>
        {/* Subtle soft shadow trail */}
        <path
          d={pathD}
          stroke="#FFD6E4"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Animated flowing dashed arrow */}
        <path
          d={pathD}
          stroke="#FF5C97"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="8 10"
          className="animate-arrow-flow"
          markerEnd={`url(#${markerId})`}
        />
      </svg>

      {/* Mobile vertical flowing arrow */}
      <svg
        viewBox="0 0 40 48"
        className="md:hidden w-9 h-11 overflow-visible"
        fill="none"
      >
        <defs>
          <marker
            id={`${markerId}-m`}
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" fill="#FF5C97" />
          </marker>
        </defs>
        <path
          d="M 20 2 C 28 16, 12 30, 20 42"
          stroke="#FFD6E4"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M 20 2 C 28 16, 12 30, 20 42"
          stroke="#FF5C97"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 8"
          className="animate-arrow-flow"
          markerEnd={`url(#${markerId}-m)`}
        />
      </svg>
    </div>
  );
};

export const MemoriesView: React.FC<MemoriesViewProps> = ({
  config,
  isMuted = false,
  isMemoryTunePlaying,
  onToggleMemoryTune,
  onAddMemory,
  onBackToBoxes,
  onNextSection,
}) => {
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [lightboxMem, setLightboxMem] = useState<PhotoMemory | null>(null);
  const [localSongPlaying, setLocalSongPlaying] = useState(() => audioEngine.isMemoryAudioPlaying());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const songPlaying = isMemoryTunePlaying ?? localSongPlaying;

  useEffect(() => {
    audioEngine.setMuted(isMuted);
  }, [isMuted]);

  const toggleBackgroundSong = () => {
    if (onToggleMemoryTune) {
      onToggleMemoryTune();
      return;
    }
    if (!audioEngine.isMemoryAudioPlaying()) {
      audioEngine.startMemoryAudio('/memories/finally-we-met.m4a', setLocalSongPlaying);
    } else {
      const next = audioEngine.toggleMemoryAudio();
      setLocalSongPlaying(next);
    }
  };

  const memories = config.memories;

  const resolvedImages = useMemo(() => {
    const map: Record<string, string> = {};
    memories.forEach((m) => {
      if (m.customImageUrl) {
        map[m.id] = m.customImageUrl;
      } else if (m.sceneKey) {
        map[m.id] = createMemoryDataUrl(m.sceneKey, config.recipientName);
      }
    });
    return map;
  }, [memories, config.recipientName]);

  const toggleLike = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    audioEngine.playKeyClick(likedIds[id] ? 2 : 5);
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextNum = String(memories.length + 1).padStart(2, '0');
        const newMem: PhotoMemory = {
          id: `mem-custom-${Date.now()}`,
          title: file.name.replace(/\.[^/.]+$/, '').slice(0, 32) || 'Special Moment',
          dateLabel: `Chapter ${nextNum}`,
          caption: 'A cherished keepsake added to our timeline.',
          customImageUrl: reader.result,
        };
        onAddMemory(newMem);
        audioEngine.playShutterClick();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <section
      className="fixed inset-0 z-20 flex flex-col px-3 sm:px-6 pt-4 pb-20 overflow-y-auto scroll-smooth"
      aria-label="Our Chronological Memory Copy Page"
    >
      {/* Top Sticky Action Bar */}
      <div className="sticky top-0 z-30 w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 py-2">
        <button
          type="button"
          onClick={onBackToBoxes}
          className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-white/90 backdrop-blur-md border border-[#F7B8CC] text-[11px] sm:text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden xs:inline sm:inline">4 Gift Boxes</span>
          <span className="xs:hidden sm:hidden">Boxes</span>
        </button>

        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#F7B8CC] text-[11px] sm:text-xs font-semibold text-[#4A192C] shadow-sm">
          <BookOpen className="w-3.5 h-3.5 text-[#FF5C97]" aria-hidden="true" />
          <span>{memories.length} Memories</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleBackgroundSong}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-white/90 backdrop-blur-md border border-[#F7B8CC] text-[11px] sm:text-xs font-semibold text-[#B8255F] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
            title={songPlaying ? 'Pause memory song' : 'Play memory song'}
          >
            <Music className="w-3.5 h-3.5 text-[#FF5C97]" aria-hidden="true" />
            <span className="hidden md:inline">Finally We Met</span>
            {songPlaying ? (
              <Pause className="w-3 h-3" aria-hidden="true" />
            ) : (
              <Play className="w-3 h-3" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#B8255F] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
          >
            <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Photo</span>
          </button>
          <button
            type="button"
            onClick={onNextSection}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5C97] to-[#FF85B3] text-[11px] sm:text-xs font-semibold text-white shadow-[0_6px_20px_rgba(255,92,151,0.35)] hover:brightness-105 transition-all cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUploadPhoto}
          className="hidden"
        />
      </div>

      {/* Single Continuous Open Copy Page (Lined Notebook Timeline) */}
      <div className="w-full max-w-6xl mx-auto mt-3 mb-8">
        <div
          className="relative rounded-3xl border border-[#F2C2D4] shadow-[0_24px_64px_rgba(184,37,95,0.16)] overflow-hidden"
          style={{
            backgroundColor: '#FFFDF9',
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(242, 184, 204, 0.34) 35px, rgba(242, 184, 204, 0.34) 36px)',
          }}
        >
          {/* Top Sakura Ribbon Accent */}
          <div className="h-1 w-full bg-aurora-ribbon" aria-hidden="true" />

          {/* Vertical Notebook Margin Line (like a real copy page) */}
          <div
            className="hidden sm:block absolute top-0 bottom-0 left-12 w-[1.5px] bg-[#FF8FAB]/45 pointer-events-none"
            aria-hidden="true"
          />

          {/* Notebook Spiral Punch Holes on Left */}
          <div
            className="hidden sm:flex absolute left-3.5 top-10 bottom-10 flex-col justify-between pointer-events-none"
            aria-hidden="true"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rounded-full bg-[#FFE8F0] border border-[#F2B5C8] shadow-inner"
              />
            ))}
          </div>

          <div className="px-5 sm:pl-20 sm:pr-10 py-8 sm:py-10">
            {/* Chapter 00 / "Started From Here" Editorial Header */}
            <header className="mb-10 pb-6 border-b border-[#F7D6E0]">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFE8F0] border border-[#F7B8CC] text-[11px] font-mono-tabular font-semibold uppercase tracking-wider text-[#B8255F] mb-3">
                <Sparkles className="w-3 h-3 text-[#FF5C97]" aria-hidden="true" />
                <span>01 — The Beginning · Started From Here</span>
              </div>

              <h1 className="font-display italic font-bold text-4xl sm:text-5xl text-[#4A192C] leading-[1.08]">
                Our Story,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D6336C] to-[#FF7AA8]">
                  Moment by Moment
                </span>
              </h1>
              <p className="text-sm sm:text-base text-[#7A3B52] mt-2 max-w-xl leading-relaxed">
                Every photo in order — from our very first ride together to where we are today.
                Follow the arrows down the page, {config.recipientName}.
              </p>
            </header>

            {/* Chronological Zigzag Timeline on the Same Copy Page */}
            <div className="flex flex-col">
              {memories.map((mem, idx) => {
                const isLeft = idx % 2 === 0;
                const imgSrc = resolvedImages[mem.id];
                const isLiked = Boolean(likedIds[mem.id]);
                const chapterNum = String(idx + 1).padStart(2, '0');
                const hasNext = idx < memories.length - 1;

                return (
                  <React.Fragment key={mem.id}>
                    <div
                      className={`flex w-full ${
                        isLeft ? 'justify-start' : 'justify-end'
                      }`}
                    >
                      <article
                        onClick={() => {
                          audioEngine.playShutterClick();
                          setLightboxMem(mem);
                        }}
                        className={`group relative w-full md:w-[74%] rounded-2xl bg-white border border-[#F2C2D4] p-5 sm:p-6 shadow-[0_12px_32px_rgba(184,37,95,0.1)] hover:shadow-[0_22px_48px_rgba(255,92,151,0.26)] hover:scale-[1.03] transition-all duration-300 ease-out cursor-pointer ${
                          isLeft
                            ? 'md:-rotate-[1deg] hover:rotate-0'
                            : 'md:rotate-[1deg] hover:rotate-0'
                        }`}
                      >
                        {/* Washi Tape Accent on Top */}
                        <div
                          className="w-20 h-4 bg-washi-gingham mx-auto -mt-7 mb-3.5 rounded-[2px] shadow-sm opacity-90"
                          aria-hidden="true"
                        />

                        <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-center">
                          {/* Photo Frame */}
                          <div className="relative w-full sm:w-72 md:w-80 aspect-[4/3] shrink-0 rounded-xl overflow-hidden bg-[#FFF0F5] border border-[#F7D6E0]">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={mem.title}
                                loading={idx < 3 ? 'eager' : 'lazy'}
                                decoding="async"
                                fetchPriority={idx < 2 ? 'high' : 'low'}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-[#8C4A63]">
                                Memory {chapterNum}
                              </div>
                            )}

                            {/* Chapter Pill */}
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-sm border border-[#F7B8CC] font-mono-tabular text-[11px] font-bold text-[#B8255F] shadow-sm">
                              #{chapterNum}
                            </span>

                            {/* Zoom hint on hover */}
                            <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-white/90 text-[#B8255F] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          </div>

                          {/* Editorial Memory Copy */}
                          <div className="flex-1 min-w-0 text-left py-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-mono-tabular font-semibold uppercase tracking-wider text-[#FF5C97]">
                                {idx === 0 ? 'Started Here' : mem.dateLabel}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => toggleLike(e, mem.id)}
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                                  isLiked
                                    ? 'bg-[#FF5C97] text-white'
                                    : 'bg-[#FFF5F8] text-[#B8255F] hover:bg-[#FFE3ED]'
                                }`}
                                aria-label={`Favorite ${mem.title}`}
                              >
                                <Heart
                                  className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`}
                                />
                              </button>
                            </div>

                            <h2 className="font-display italic font-bold text-2xl sm:text-3xl lg:text-4xl text-[#4A192C] mt-1.5 leading-tight">
                              {mem.title}
                            </h2>

                            <p className="text-sm sm:text-base text-[#7A3B52] mt-2.5 leading-relaxed">
                              {mem.caption}
                            </p>
                          </div>
                        </div>
                      </article>
                    </div>

                    {/* Animated Curved Arrow pointing from this memory to the next */}
                    {hasNext && (
                      <AnimatedTimelineArrow
                        direction={isLeft ? 'ltr' : 'rtl'}
                        index={idx}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Footer Continuation Note at Bottom of Copy Page */}
            <footer className="mt-12 pt-6 border-t border-[#F7D6E0] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="font-display italic font-bold text-2xl text-[#4A192C]">
                  And the story is still going… ♥
                </p>
                <p className="text-xs text-[#8C4A63] mt-0.5">
                  Tap any photo above to view it full-size, or unwrap your next gift box.
                </p>
              </div>

              <button
                type="button"
                onClick={onNextSection}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF5C97] to-[#FF85B3] text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,92,151,0.35)] hover:brightness-105 transition-all cursor-pointer shrink-0"
              >
                <span>Back to Gift Boxes</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </footer>
          </div>
        </div>
      </div>

      {/* Full-Resolution Animated Scale-Up Photo Popup Modal */}
      {lightboxMem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A192C]/65 backdrop-blur-sm animate-backdrop-fade"
          onClick={() => setLightboxMem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxMem.title}
        >
          <div
            className="relative max-w-3xl w-full rounded-3xl bg-white border border-[#F7B8CC] p-4 sm:p-5 shadow-[0_28px_80px_rgba(74,25,44,0.45)] overflow-hidden animate-popup-scale"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxMem(null)}
              className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full bg-white/90 border border-[#F7B8CC] text-[#B8255F] hover:bg-[#FF5C97] hover:text-white transition-colors flex items-center justify-center cursor-pointer shadow-sm"
              aria-label="Close photo preview"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="rounded-2xl overflow-hidden bg-[#FFF5F8] max-h-[70vh] flex items-center justify-center">
              <img
                src={resolvedImages[lightboxMem.id]}
                alt={lightboxMem.title}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>

            <div className="pt-3 px-2 flex items-baseline justify-between gap-3">
              <div>
                <h3 className="font-display italic font-bold text-2xl text-[#4A192C]">
                  {lightboxMem.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#7A3B52] mt-0.5">
                  {lightboxMem.caption}
                </p>
              </div>
              <span className="text-xs font-mono-tabular font-semibold text-[#FF5C97] shrink-0">
                {lightboxMem.dateLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
