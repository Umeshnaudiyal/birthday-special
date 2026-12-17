import React from 'react';
import { Flame, RotateCcw, Sparkles, Wind } from 'lucide-react';

interface CakeWishViewProps {
  recipientName: string;
  candleLit: boolean;
  wishMade: boolean;
  onToggleCandles: () => void;
  onFireworks: () => void;
  onReplayAll: () => void;
}

export const CakeWishView: React.FC<CakeWishViewProps> = ({
  recipientName,
  candleLit,
  wishMade,
  onToggleCandles,
  onFireworks,
  onReplayAll,
}) => {
  return (
    <section
      className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-4 sm:px-6 pt-6 sm:pt-12 pb-20 sm:pb-24"
      aria-label="Make a Birthday Wish Cake Finale"
    >
      {/* Top Grand Finale Header */}
      <div className="text-center max-w-2xl mx-auto pointer-events-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#B8255F] mb-2 sm:mb-2.5 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#FF5C97]" aria-hidden="true" />
          <span>Grand Birthday Finale</span>
        </div>

        <h1 className="font-display italic font-bold text-4xl sm:text-6xl lg:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-[#D6336C] via-[#FF5C97] to-[#E87A90] drop-shadow-[0_2px_16px_rgba(255,255,255,0.9)] leading-tight">
          {wishMade && !candleLit
            ? `Happy Birthday, ${recipientName}!`
            : `Make a Wish, ${recipientName}`}
        </h1>

        <p className="text-xs sm:text-base font-medium text-[#7A3B52] mt-1.5 sm:mt-2">
          {wishMade && !candleLit
            ? 'Your birthday wish is floating up to the stars ✨ May every dream come true.'
            : 'Close your eyes, make a special wish, and tap the cake or button below to blow out all 3 candles · Drag to orbit 360°'}
        </p>
      </div>

      {/* Center intentionally open & pointer-events-none so the upgraded 2-tier 3D Birthday Cake is orbitable and directly clickable! */}
      <div className="flex-1" aria-hidden="true" />

      {/* Bottom Interactive Celebration Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleCandles}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#FF4D94] via-[#FF6EB4] to-[#FF9E7D] hover:brightness-105 text-sm sm:text-base font-bold text-white shadow-[0_8px_28px_rgba(255,92,168,0.4)] transition-all cursor-pointer"
        >
          {candleLit ? (
            <>
              <Wind className="w-5 h-5" aria-hidden="true" />
              <span>Blow Out the Candles & Make a Wish</span>
            </>
          ) : (
            <>
              <Flame className="w-5 h-5" aria-hidden="true" />
              <span>Relight the Candles</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onFireworks}
          className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-sm font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-[#FF5C97]" aria-hidden="true" />
          <span>Fireworks</span>
        </button>

        <button
          type="button"
          onClick={onReplayAll}
          className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/80 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Replay Surprises</span>
        </button>
      </div>
    </section>
  );
};
