import React from 'react';
import { Check, Gift, RotateCcw, Sparkles } from 'lucide-react';
import {
  BOX_SURPRISE_LABELS,
  BoxSurpriseKey,
  GIFT_BOXES,
} from '../types/gift';

interface GiftBoxesViewProps {
  recipientName: string;
  hoveredBoxId: number | null;
  boxAssignments: Partial<Record<number, BoxSurpriseKey>>;
  onHoverBox: (boxId: number | null) => void;
  onSelectBox: (boxId: number) => void;
  onResetBoxes: () => void;
}

export const GiftBoxesView: React.FC<GiftBoxesViewProps> = ({
  recipientName,
  hoveredBoxId,
  boxAssignments,
  onHoverBox,
  onSelectBox,
  onResetBoxes,
}) => {
  const openedCount = Object.keys(boxAssignments).length;
  const remaining = Math.max(0, GIFT_BOXES.length - openedCount);

  let headline = 'You unlocked it';
  let subtitle = 'Your surprises are waiting for you';
  let instruction = 'Click any of the 4 gift boxes below to unwrap your first surprise';

  if (openedCount === 1) {
    headline = '3 Surprises Waiting';
    subtitle = 'That was just the first gift…';
    instruction = 'Pick any of the remaining wrapped boxes to reveal your next surprise';
  } else if (openedCount === 2) {
    headline = '2 Surprises Waiting';
    subtitle = 'You’re halfway through your birthday gifts';
    instruction = 'Choose one of the 2 wrapped boxes to continue';
  } else if (openedCount === 3) {
    headline = '1 Final Surprise Left';
    subtitle = 'Ready for the most special one of all?';
    instruction = 'Click the last wrapped gift box to unveil the grand finale';
  } else if (openedCount >= 4) {
    headline = 'All Surprises Unwrapped';
    subtitle = `Happy Birthday, ${recipientName}! Every gift is yours`;
    instruction = 'Click any opened box below to revisit that surprise anytime';
  }

  return (
    <section
      className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-4 sm:px-6 pt-5 sm:pt-12 pb-20 sm:pb-24"
      aria-label="Surprise Gift Boxes Hub"
    >
      {/* Dynamic Progress-Aware Hero Header */}
      <div className="text-center max-w-2xl mx-auto pointer-events-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-[11px] sm:text-xs font-semibold text-[#B8255F] mb-2 sm:mb-3 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#FF5C97]" aria-hidden="true" />
          <span>
            {openedCount === 0
              ? `Happy Birthday, ${recipientName}`
              : `${openedCount} of ${GIFT_BOXES.length} Gifts Unwrapped`}
          </span>
        </div>

        <h1 className="font-display italic font-bold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#D6336C] via-[#FF5C97] to-[#E87A90] drop-shadow-[0_2px_16px_rgba(255,255,255,0.9)] leading-tight">
          {headline}
        </h1>

        <p className="text-sm sm:text-lg font-semibold text-[#4A192C] mt-1.5 sm:mt-2 tracking-wide">
          {subtitle}
        </p>
        <p className="text-xs sm:text-sm text-[#7A3B52] mt-1">
          {instruction}
        </p>
      </div>

      {/* Middle area intentionally open & pointer-events-none so the 4 live 3D Gift Boxes remain directly clickable */}
      <div className="flex-1" aria-hidden="true" />

      {/* Synchronized Interactive Cards Below the 4 3D Boxes */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-3 pointer-events-auto">
        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
          {GIFT_BOXES.map((box) => {
            const isHovered = hoveredBoxId === box.id;
            const revealedKey = boxAssignments[box.id];
            const isOpened = Boolean(revealedKey);
            return (
              <button
                key={box.id}
                type="button"
                onMouseEnter={() => onHoverBox(box.id)}
                onMouseLeave={() => onHoverBox(null)}
                onClick={() => onSelectBox(box.id)}
                className={`group flex flex-col items-center justify-center gap-1 px-4 py-3 rounded-2xl border backdrop-blur-md transition-all duration-200 cursor-pointer ${
                  isHovered
                    ? 'bg-white border-[#FF5C97] -translate-y-1 shadow-[0_10px_28px_rgba(255,92,151,0.22)]'
                    : isOpened
                      ? 'bg-white/85 border-[#52B788]/60 hover:border-[#40916C] hover:bg-white'
                      : 'bg-white/80 border-[#F7B8CC] hover:border-[#FF5C97] hover:bg-white shadow-[0_6px_20px_rgba(255,107,157,0.12)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-white shadow-sm"
                    style={{ backgroundColor: box.accentHex }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold tracking-wider uppercase text-[#4A192C]">
                    {box.label}
                  </span>
                  {isOpened && (
                    <span className="w-4 h-4 rounded-full bg-[#52B788]/20 text-[#2D6A4F] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                    isOpened
                      ? 'text-[#2D6A4F]'
                      : 'text-[#B8255F] group-hover:text-[#FF5C97]'
                  }`}
                >
                  {isOpened && revealedKey ? (
                    <span>{BOX_SURPRISE_LABELS[revealedKey]} · Revisit</span>
                  ) : (
                    <>
                      <Gift className="w-3 h-3 text-[#FF5C97]" aria-hidden="true" />
                      <span>{remaining === 1 ? 'Open Final Gift' : 'Tap to Unwrap'}</span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {openedCount >= GIFT_BOXES.length && (
          <button
            type="button"
            onClick={onResetBoxes}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Re-wrap All 4 Gift Boxes</span>
          </button>
        )}
      </div>
    </section>
  );
};
