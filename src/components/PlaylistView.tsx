import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Disc3,
  Heart,
  Music2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { GiftConfig, MIXTAPE_TRACKS } from '../types/gift';
import { audioEngine } from '../utils/audioEngine';

interface PlaylistViewProps {
  config: GiftConfig;
  trackIndex: number;
  isPlaying: boolean;
  elapsed: number;
  duration: number;
  volume: number;
  onTogglePlay: () => void;
  onSelectTrack: (idx: number) => void;
  onVolumeChange: (val: number) => void;
  onBack: () => void;
  onNextSection: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export const PlaylistView: React.FC<PlaylistViewProps> = ({
  config,
  trackIndex,
  isPlaying,
  elapsed,
  duration,
  volume,
  onTogglePlay,
  onSelectTrack,
  onVolumeChange,
  onBack,
  onNextSection,
}) => {
  const [liked, setLiked] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const activeTrack = MIXTAPE_TRACKS[trackIndex] || MIXTAPE_TRACKS[0];
  const progressPct = duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0;

  return (
    <section
      className="fixed inset-0 z-20 pointer-events-auto md:pointer-events-none flex flex-col justify-between px-4 sm:px-10 pt-5 sm:pt-7 pb-20 sm:pb-24 overflow-y-auto md:overflow-hidden"
      aria-label="A Playlist Made For You"
    >
      {/* Decorative Musical Staff SVG Flourishes (matching reference layout in glowing aurora ink) */}
      <svg
        className="fixed top-10 right-6 w-56 sm:w-72 opacity-50 pointer-events-none hidden md:block"
        viewBox="0 0 320 140"
        fill="none"
        aria-hidden="true"
      >
        {[0, 10, 20, 30, 40].map((offset) => (
          <path
            key={offset}
            d={`M10 ${92 + offset} C 85 ${122 + offset}, 160 ${15 + offset}, 310 ${48 + offset}`}
            stroke="url(#staffGradTop)"
            strokeWidth="1.2"
          />
        ))}
        <circle cx="96" cy="96" r="7" fill="#FF7AA8" />
        <path d="M102 96 V52 L134 42 V84" stroke="#FFD6E7" strokeWidth="2.4" />
        <circle cx="128" cy="84" r="7" fill="#C084FC" />
        <circle cx="218" cy="56" r="7.5" fill="#4CE8FF" />
        <path d="M225 56 V16 L266 24 V62" stroke="#FFD166" strokeWidth="2.4" />
        <circle cx="259" cy="62" r="7.5" fill="#FFD166" />
        <defs>
          <linearGradient id="staffGradTop" x1="0" y1="0" x2="320" y2="140">
            <stop offset="0%" stopColor="#FF5CA8" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#C084FC" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#4CE8FF" stopOpacity="0.65" />
          </linearGradient>
        </defs>
      </svg>

      {/* Top Header */}
      <div className="w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onBack}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Gift Boxes</span>
        </button>

        <button
          type="button"
          onClick={onNextSection}
          className="pointer-events-auto sm:order-3 inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#FF5C97] to-[#FF85B3] hover:brightness-105 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(255,92,151,0.35)] transition-all cursor-pointer whitespace-nowrap"
        >
          <span>Next: Pick Next Box</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="w-full sm:w-auto sm:order-2 text-center pointer-events-auto">
          <h1 className="font-display italic font-bold text-3xl sm:text-5xl lg:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-[#D6336C] via-[#FF5C97] to-[#E87A90] leading-tight">
            A Playlist Made For You
          </h1>
          <p className="font-display italic text-base sm:text-xl text-[#7A3B52] mt-0.5 sm:mt-1">
            Songs that somehow sound like us
          </p>
        </div>
      </div>

      {/* Main Split Stage: Left Light Sakura Music Card + Right Open 3D Spinning Vinyl LP */}
      <div className="w-full max-w-6xl mx-auto my-auto pt-3 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center">
        {/* Soft Frosted Sakura Music Player Card */}
        <div className="md:col-span-5 lg:col-span-4 pointer-events-auto rounded-3xl bg-white/88 backdrop-blur-xl border border-[#F7B8CC] shadow-[0_24px_60px_rgba(255,107,157,0.18)] overflow-hidden">
          <div className="h-[3px] w-full bg-aurora-ribbon" aria-hidden="true" />

          <div className="p-4 sm:p-5">
            {/* Vibrant Album Artwork Cover */}
            <div
              className="relative w-full aspect-[16/10] sm:aspect-square max-h-[160px] sm:max-h-[210px] rounded-2xl overflow-hidden shadow-lg flex flex-col items-center justify-center p-4 sm:p-5 text-center border border-white/40"
              style={{ background: activeTrack.coverGradient }}
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/15 border border-white/40 flex items-center justify-center mb-1.5 sm:mb-2">
                <Music2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" aria-hidden="true" />
              </div>
              <p className="font-display italic font-bold text-2xl sm:text-3xl text-white drop-shadow-md leading-tight">
                {activeTrack.title}
              </p>
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-white/95 mt-1">
                {config.recipientName} · {activeTrack.artist}
              </p>
            </div>

            {/* Track Info & Like Toggle */}
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#4A192C] truncate">
                  {activeTrack.title}
                </h2>
                <p className="text-xs text-[#7A3B52] truncate mt-0.5">
                  {activeTrack.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playKeyClick(5);
                  setLiked((prev) => !prev);
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  liked
                    ? 'text-[#FF5C97] bg-[#FFE8F0]'
                    : 'text-[#8C4A63] hover:text-[#4A192C] bg-[#FFF5F8]'
                }`}
                aria-label="Like track"
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Scrubber & Timestamps */}
            <div className="mt-4">
              <div className="h-1.5 rounded-full bg-[#FFE3ED] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF5C97] via-[#FF85B3] to-[#F7B267] transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#8C4A63] mt-1.5">
                <span>{formatTime(elapsed)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Playback Transport Controls */}
            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playKeyClick(1);
                  setShuffle((s) => !s);
                }}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  shuffle ? 'text-[#FF5C97]' : 'text-[#8C4A63] hover:text-[#4A192C]'
                }`}
                aria-label="Toggle shuffle"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTrack((trackIndex - 1 + MIXTAPE_TRACKS.length) % MIXTAPE_TRACKS.length)}
                className="w-9 h-9 rounded-full text-[#7A3B52] hover:bg-[#FFE8F0] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous song"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF5C97] to-[#FF85B3] text-white hover:scale-105 shadow-[0_6px_20px_rgba(255,92,151,0.38)] flex items-center justify-center transition-transform cursor-pointer"
                aria-label={isPlaying ? 'Pause song' : 'Play song'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectTrack((trackIndex + 1) % MIXTAPE_TRACKS.length)}
                className="w-9 h-9 rounded-full text-[#7A3B52] hover:bg-[#FFE8F0] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next song"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <span className="w-8 h-8 rounded-full flex items-center justify-center text-[#FF5C97]" aria-hidden="true">
                <Repeat className="w-4 h-4" />
              </span>
            </div>

            {/* Compact Track Selector */}
            <div className="mt-4 pt-3 border-t border-[#F7D6E0] space-y-1">
              {MIXTAPE_TRACKS.map((track, idx) => {
                const isSelected = idx === trackIndex;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTrack(idx)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFE8F0] text-[#4A192C] border border-[#FF85B3]/60'
                        : 'text-[#7A3B52] hover:bg-[#FFF5F8] border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Disc3
                        className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#FF5C97]' : 'text-[#C984A0]'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">{track.title}</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#8C4A63] shrink-0">
                      {formatTime(track.durationSec)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Volume Slider */}
            <div className="mt-3 flex items-center gap-2.5">
              <Volume2 className="w-3.5 h-3.5 text-[#8C4A63] shrink-0" aria-hidden="true" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-full accent-[#FF5C97] cursor-pointer"
                aria-label="Music volume"
              />
            </div>
          </div>
        </div>

        {/* Right Side Open Showcase for the Live 3D Spinning Vinyl Record */}
        <div className="hidden md:flex md:col-span-7 lg:col-span-8 flex-col items-center justify-end min-h-[380px]">
          <div className="pointer-events-auto mt-auto px-4 py-2 rounded-full bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] shadow-sm">
            {isPlaying
              ? `Now spinning on 3D Vinyl · ${activeTrack.title}`
              : 'Press Play on the player to spin the 3D Vinyl Record'}
          </div>
        </div>
      </div>

      <div className="h-2" aria-hidden="true" />
    </section>
  );
};
