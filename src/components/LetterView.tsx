import React from 'react';
import { ArrowLeft, ArrowRight, Edit3, Gift, Heart } from 'lucide-react';
import { GIFT_BOXES, GiftConfig } from '../types/gift';

interface LetterViewProps {
  config: GiftConfig;
  openedBoxes: number[];
  onEditLetter: () => void;
  onBack: () => void;
  onNextSection: () => void;
}

export const LetterView: React.FC<LetterViewProps> = ({
  config,
  openedBoxes,
  onEditLetter,
  onBack,
  onNextSection,
}) => {
  const paragraphs = config.letterBody
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      className="fixed inset-0 z-20 flex flex-col justify-between px-4 sm:px-8 pt-6 pb-24 overflow-y-auto"
      aria-label="A Letter From My Heart"
    >
      {/* Top Header + Visible 4 Gift Boxes Continuity Strip */}
      <div className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Gift Boxes</span>
          </button>
          <h1 className="font-display italic font-bold text-3xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-[#D6336C] via-[#FF5C97] to-[#E87A90] leading-tight">
            A Letter From My Heart
          </h1>
        </div>

        {/* The 4 Gift Boxes remain visibly displayed right alongside the message! */}
        <div className="flex items-center gap-2">
          {GIFT_BOXES.map((box) => {
            const isHighlighted = openedBoxes.includes(box.id);
            return (
              <div
                key={box.id}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold backdrop-blur-md ${
                  isHighlighted
                    ? 'bg-white border-[#FF5C97] text-[#4A192C] shadow-sm'
                    : 'bg-white/75 border-[#F7B8CC] text-[#7A3B52]'
                }`}
                title={`${box.label} surprise`}
              >
                <Gift
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: box.accentHex }}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">{box.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Vintage Lined Stationery Letter Sheet + Cute Cat & Floral Branch */}
      <div className="relative w-full max-w-4xl mx-auto my-auto py-4 flex items-center justify-center">
        {/* Decorative Warm Lined Torn-Edge Notebook Letter Card */}
        <div
          className="relative w-full max-w-2xl rounded-2xl shadow-[0_28px_72px_rgba(0,0,0,0.75)] border border-[#E8D4B2] overflow-hidden"
          style={{
            backgroundColor: '#F7EBD3',
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(164, 128, 86, 0.28) 31px, rgba(164, 128, 86, 0.28) 32px)',
          }}
        >
          {/* Left Notebook Margin Punch Holes */}
          <div
            className="absolute left-4 top-8 bottom-8 flex flex-col justify-around pointer-events-none"
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4].map((dot) => (
              <span
                key={dot}
                className="w-3.5 h-3.5 rounded-full bg-[#1C1232]/20 border border-[#C9AF88]/60 shadow-inner"
              />
            ))}
          </div>

          <div className="pl-9 sm:pl-16 pr-5 sm:pr-12 py-6 sm:py-10 text-[#4D2618]">
            <p className="font-display italic font-bold text-2xl sm:text-3xl text-[#6A2B26] mb-4">
              {config.letterGreeting}
            </p>

            <div className="space-y-4 text-sm sm:text-[16px] font-semibold leading-[2rem] tracking-wide text-[#572B1C]">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 text-right">
              <p className="font-display italic font-bold text-2xl sm:text-3xl text-[#E34D7B]">
                {config.letterClosing}
              </p>
              <Heart className="w-5 h-5 text-[#FF4D88] fill-[#FF4D88]" aria-hidden="true" />
            </div>

            <div className="mt-1 text-right text-xs font-semibold text-[#8A5645]">
              — {config.senderName}
            </div>
          </div>
        </div>

        {/* Custom Cute Heart-Holding Cat Illustration (Bottom Left, matching reference) */}
        <svg
          className="hidden md:block absolute -left-4 -bottom-4 w-36 h-36 drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)] pointer-events-none"
          viewBox="0 0 180 180"
          fill="none"
          aria-hidden="true"
        >
          {/* Floating little hearts */}
          <path d="M128 38 C128 32, 138 30, 138 37 C138 30, 148 32, 148 38 C148 46, 138 52, 138 52 C138 52, 128 46, 128 38 Z" fill="#FF4D88" />
          <path d="M150 56 C150 52, 157 50, 157 55 C157 50, 164 52, 164 56 C164 62, 157 66, 157 66 C157 66, 150 62, 150 56 Z" fill="#FF7AA8" />
          <path d="M116 26 C116 23, 121 22, 121 25 C121 22, 126 23, 126 26 C126 30, 121 33, 121 33 C121 33, 116 30, 116 26 Z" fill="#FFD166" />
          {/* Cat ears */}
          <path d="M36 74 L26 32 L68 54 Z" fill="#F2A463" stroke="#2D1528" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M126 70 L132 30 L96 52 Z" fill="#FFF8F0" stroke="#2D1528" strokeWidth="4.5" strokeLinejoin="round" />
          {/* Cat head */}
          <ellipse cx="82" cy="96" rx="56" ry="48" fill="#FFF8F0" stroke="#2D1528" strokeWidth="4.5" />
          {/* Orange calico patch */}
          <path d="M34 74 C44 52, 74 48, 82 64 C70 74, 48 84, 30 92 Z" fill="#F2A463" />
          {/* Happy closed eyes */}
          <path d="M52 94 Q60 85 68 94" stroke="#2D1528" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M96 92 Q104 83 112 92" stroke="#2D1528" strokeWidth="4.5" strokeLinecap="round" />
          {/* Rosy blush cheeks */}
          <ellipse cx="46" cy="103" rx="8" ry="4.5" fill="#FF8AB4" opacity="0.7" />
          <ellipse cx="118" cy="101" rx="8" ry="4.5" fill="#FF8AB4" opacity="0.7" />
          {/* Cute cat smile */}
          <path d="M74 98 Q82 106 86 98 Q90 106 96 98" stroke="#2D1528" strokeWidth="3.5" strokeLinecap="round" />
          {/* Big bright red heart held in paws */}
          <path
            d="M82 162 C44 138, 42 112, 62 106 C74 102, 80 112, 82 117 C84 112, 90 102, 102 106 C122 112, 120 138, 82 162 Z"
            fill="#FF3D6E"
            stroke="#2D1528"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Paws hugging the heart */}
          <ellipse cx="48" cy="138" rx="14" ry="18" fill="#FFF8F0" stroke="#2D1528" strokeWidth="4.5" />
          <ellipse cx="116" cy="138" rx="14" ry="18" fill="#F2A463" stroke="#2D1528" strokeWidth="4.5" />
        </svg>

        {/* Custom Cherry Blossom Floral Sprig Illustration (Right Side, matching reference) */}
        <svg
          className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 w-28 h-80 drop-shadow-[0_10px_24px_rgba(255,92,168,0.3)] pointer-events-none"
          viewBox="0 0 110 340"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M52 325 C46 250, 68 180, 56 105 C48 60, 58 28, 42 12"
            stroke="#6AA876"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {[
            { cx: 58, cy: 52, r: 16 },
            { cx: 64, cy: 118, r: 19 },
            { cx: 48, cy: 190, r: 22 },
            { cx: 62, cy: 258, r: 17 },
          ].map((fl, idx) => (
            <g key={idx} transform={`translate(${fl.cx}, ${fl.cy})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy={-fl.r * 0.65}
                  rx={fl.r * 0.48}
                  ry={fl.r * 0.68}
                  fill="#FFB5D2"
                  stroke="#FFF3F8"
                  strokeWidth="1.2"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r={fl.r * 0.28} fill="#FF4D88" />
              <circle cx="0" cy="0" r={fl.r * 0.13} fill="#FFD166" />
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom Action Footer */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onEditLetter}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit Letter</span>
        </button>

        <button
          type="button"
          onClick={onNextSection}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF5C97] to-[#FF85B3] hover:brightness-105 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,92,151,0.35)] transition-all cursor-pointer"
        >
          <span>Next: A Fun Question</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
