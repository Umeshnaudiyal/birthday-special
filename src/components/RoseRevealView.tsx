import React from 'react';
import { ArrowRight, Cake, Heart, Sparkles } from 'lucide-react';

interface RoseRevealViewProps {
  recipientName: string;
  senderName: string;
  onSparkleBurst: () => void;
  onNextCake: () => void;
}

export const RoseRevealView: React.FC<RoseRevealViewProps> = ({
  recipientName,
  senderName,
  onSparkleBurst,
  onNextCake,
}) => {
  return (
    <section
      className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-4 sm:px-6 pt-6 sm:pt-14 pb-20 sm:pb-24"
      aria-label="I Love You Too Rose Reveal"
    >
      {/* Top Romantic Announcement */}
      <div className="text-center max-w-2xl mx-auto pointer-events-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#B8255F] mb-2.5 sm:mb-3 shadow-sm">
          <Heart className="w-3.5 h-3.5 text-[#FF4D88] fill-[#FF4D88]" aria-hidden="true" />
          <span>You caught my heart!</span>
        </div>

        <h1 className="font-display italic font-bold text-4xl sm:text-6xl lg:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-[#D6336C] via-[#FF5C97] to-[#E87A90] drop-shadow-[0_2px_16px_rgba(255,255,255,0.9)] leading-tight">
          I Love You Too ❤️
        </h1>

        <p className="font-display italic text-lg sm:text-2xl text-[#4A192C] mt-1.5 sm:mt-2 font-semibold">
          A blooming rose for you, {recipientName} — from {senderName}, always 🌹
        </p>
      </div>

      {/* Center intentionally open & pointer-events-none so the 3D Velvet Rose is 100% unobstructed and orbitable */}
      <div className="flex-1" aria-hidden="true" />

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
        <button
          type="button"
          onClick={onSparkleBurst}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-sm font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-[#FF5C97]" aria-hidden="true" />
          <span>Shower Petals</span>
        </button>

        <button
          type="button"
          onClick={onNextCake}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#FF4D94] to-[#FF85B3] hover:brightness-105 text-sm sm:text-base font-bold text-white shadow-[0_8px_28px_rgba(255,92,168,0.4)] transition-all cursor-pointer"
        >
          <Cake className="w-5 h-5" aria-hidden="true" />
          <span>Grand Finale: Make a Wish</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
