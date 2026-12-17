import React, { useEffect, useState } from 'react';
import { Check, Delete, Heart, LockOpen, SlidersHorizontal, X } from 'lucide-react';
import { GiftConfig } from '../types/gift';
import { audioEngine } from '../utils/audioEngine';

interface PasscodeGateProps {
  config: GiftConfig;
  onUnlock: () => void;
  onOpenCustomize: () => void;
}

export const PasscodeGate: React.FC<PasscodeGateProps> = ({
  config,
  onUnlock,
  onOpenCustomize,
}) => {
  const [entered, setEntered] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [mobilePadOpen, setMobilePadOpen] = useState(false);

  const handleDigit = (digit: string) => {
    if (entered.length >= 4) return;
    audioEngine.playKeyClick(Number(digit));
    setErrorMsg(null);
    const next = entered + digit;
    setEntered(next);
    if (next.length === 4) {
      window.setTimeout(() => verifyCode(next), 140);
    }
  };

  const handleBackspace = () => {
    if (!entered.length) return;
    audioEngine.playKeyClick(-2);
    setErrorMsg(null);
    setEntered((prev) => prev.slice(0, -1));
  };

  const verifyCode = (codeToCheck: string) => {
    if (codeToCheck === config.passcode) {
      audioEngine.playUnlockChime();
      onUnlock();
    } else {
      audioEngine.playErrorTone();
      setErrorMsg('Not quite — try the birthday hint below.');
      setShaking(true);
      window.setTimeout(() => {
        setShaking(false);
        setEntered('');
      }, 420);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && entered.length === 4) {
        verifyCode(entered);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keypadRows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col lg:flex-row overflow-hidden">
      {/* Left side: Light, airy cherry-blossom stage header leaving the swaying 3D Portrait Medallion unobstructed */}
      <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 lg:p-10 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto max-w-md">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#F7B8CC]/70 text-[#B8255F] text-[11px] sm:text-xs font-semibold tracking-wide shadow-sm">
            <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FF5C97] fill-[#FF5C97] shrink-0" aria-hidden="true" />
            <span>{config.recipientName} tere liye meri trf se</span>
            <span aria-hidden="true" className="text-[#E08CA8]">·</span>
            <span className="text-[#7A3B52]">From {config.senderName}</span>
          </div>
          <h1 className="font-display italic font-bold text-3xl sm:text-5xl text-[#4A192C] leading-[1.06] mt-2 sm:mt-3 text-balance drop-shadow-[0_2px_10px_rgba(255,255,255,0.85)]">
            {config.headline}
          </h1>
          <div className="mt-2 inline-flex flex-col">
            <p className="bg-white/85 backdrop-blur-md border border-[#F7B8CC]/70 text-[#7A3B52] font-display italic text-sm sm:text-lg px-3 sm:px-4 py-1 tracking-wide rounded-t-lg shadow-sm">
              {config.subheadline}
            </p>
            <div className="h-[2px] w-full bg-aurora-ribbon rounded-b-lg" aria-hidden="true" />
          </div>
        </div>

        {/* Mobile Bottom Unlock CTA (keeps the 3D portrait photo 100% visible until tapped) */}
        <div className="lg:hidden flex flex-col items-center gap-3 pointer-events-auto pb-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playKeyClick(3);
              setMobilePadOpen(true);
            }}
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF5C97] via-[#FF7AA8] to-[#FF9EBB] text-white font-semibold text-base shadow-[0_12px_32px_rgba(255,92,151,0.42)] border border-white/60 active:scale-95 transition-transform cursor-pointer"
          >
            <LockOpen className="w-5 h-5" aria-hidden="true" />
            <span>Unlock Surprise ♡</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-[#F7B8CC]/60 text-xs font-semibold text-[#B8255F] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Personalize this gift</span>
          </button>
        </div>

        {/* Desktop Footer */}
        <div className="hidden lg:flex items-center gap-4 pointer-events-auto text-xs text-[#7A3B52]">
          <span className="font-medium">Cherry Blossom Keepsake</span>
          <span aria-hidden="true" className="text-[#D88FA8]">·</span>
          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex items-center gap-1.5 font-semibold text-[#B8255F] underline underline-offset-4 hover:text-[#FF5C97] transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Personalize this gift
          </button>
        </div>
      </div>

      {/* Mobile Glassmorphism Backdrop when Unlock pad is open */}
      {mobilePadOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden bg-[#4A192C]/25 backdrop-blur-[3px] pointer-events-auto animate-backdrop-fade"
          onClick={() => setMobilePadOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Right side on Desktop / Glassmorphic Modal Pad on Mobile */}
      <aside
        className={`${
          mobilePadOpen
            ? 'fixed inset-x-4 bottom-4 top-auto z-30 flex animate-popup-scale rounded-3xl'
            : 'hidden'
        } lg:static lg:z-auto lg:flex pointer-events-auto relative lg:w-[440px] xl:w-[480px] shrink-0 items-center justify-center px-5 py-6 sm:p-8 lg:pl-10 pb-[max(1.5rem,env(safe-area-inset-bottom))] bg-white/60 backdrop-blur-2xl border border-white/75 lg:border-y-0 lg:border-r-0 lg:border-l lg:border-[#F7B8CC]/65 lg:rounded-none shadow-[0_24px_64px_rgba(184,37,95,0.28)] lg:shadow-[0_20px_50px_rgba(255,107,157,0.16)]`}
      >
        {/* Sakura rose-gold top hairline accent */}
        <div className="absolute top-0 inset-x-0 h-[3px] bg-aurora-ribbon rounded-t-3xl lg:rounded-none" aria-hidden="true" />

        {/* Mobile Close Button to return to full photo view */}
        <button
          type="button"
          onClick={() => setMobilePadOpen(false)}
          className="lg:hidden absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/80 border border-[#F7B8CC] text-[#B8255F] hover:bg-[#FF5C97] hover:text-white transition-colors flex items-center justify-center cursor-pointer shadow-sm"
          aria-label="Close passcode pad"
        >
          <X className="w-4 h-4" />
        </button>

        <div className={`w-full max-w-[310px] sm:max-w-[330px] flex flex-col items-center ${shaking ? 'animate-keypad-shake' : ''}`}>
          {/* Washi-taped soft ivory keepsake note */}
          <div className="relative mb-4 sm:mb-6 flex flex-col items-center">
            <div className="w-14 sm:w-16 h-3.5 sm:h-4 bg-washi-gingham -mb-2 z-10 rotate-[-2deg] shadow-sm rounded-[2px]" aria-hidden="true" />
            <div className="bg-[#FFF9FB] border border-[#F7C3D4] px-6 sm:px-7 py-2 sm:py-2.5 shadow-md rotate-[-0.8deg] rounded-xl">
              <h2 className="font-display italic font-semibold text-xl sm:text-2xl text-[#4A192C] whitespace-nowrap">
                Enter a passcode ♡
              </h2>
            </div>
          </div>

          {/* 4 Soft Sakura Passcode digit boxes */}
          <div
            className="grid grid-cols-4 gap-2.5 sm:gap-3 w-full mb-4 sm:mb-5"
            role="group"
            aria-label="Passcode entry slots"
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < entered.length;
              return (
                <div
                  key={idx}
                  className={`h-11 sm:h-12 rounded-xl border-2 flex items-center justify-center font-mono-tabular text-lg sm:text-xl font-semibold transition-transform duration-150 ${
                    filled
                      ? 'bg-[#FFE8F0] border-[#FF5C97] text-[#B8255F] scale-[1.03] shadow-[0_0_16px_rgba(255,92,151,0.22)]'
                      : 'bg-white/90 border-[#F4C2D3] text-transparent'
                  }`}
                >
                  {filled ? entered[idx] : '•'}
                </div>
              );
            })}
          </div>

          {/* Fixed-height validation feedback */}
          <div className="h-5 mb-2 text-center" role="status" aria-live="polite">
            {errorMsg ? (
              <p className="text-xs font-semibold text-[#D6336C]">{errorMsg}</p>
            ) : (
              <p className="text-xs font-medium text-[#8C4A63]">
                Hint: {config.passcodeHint}
              </p>
            )}
          </div>

          {/* Tactile circular sakura-pearl keypad */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 w-full max-w-[236px] sm:max-w-[276px] mt-1">
            {keypadRows.flat().map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] mx-auto rounded-full bg-white/95 border border-[#F7C3D4] shadow-[0_4px_0_#F2C2D4,0_8px_18px_rgba(255,107,157,0.14)] active:translate-y-[3px] hover:bg-[#FFF0F5] hover:border-[#FF5C97] transition-all flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5C97]"
                aria-label={`Digit ${digit}`}
              >
                <span className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#4A192C] underline decoration-[#FF85B3] decoration-2 underline-offset-4">
                  {digit}
                </span>
              </button>
            ))}

            {/* Backspace */}
            <button
              type="button"
              onClick={handleBackspace}
              className="h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] mx-auto rounded-full bg-white/95 border border-[#F7C3D4] shadow-[0_4px_0_#F2C2D4] active:translate-y-[3px] hover:bg-[#FFF0F5] hover:border-[#FF5C97] transition-all flex items-center justify-center text-[#B8255F] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5C97]"
              aria-label="Delete last digit"
            >
              <Delete className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Zero */}
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] mx-auto rounded-full bg-white/95 border border-[#F7C3D4] shadow-[0_4px_0_#F2C2D4,0_8px_18px_rgba(255,107,157,0.14)] active:translate-y-[3px] hover:bg-[#FFF0F5] hover:border-[#FF5C97] transition-all flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5C97]"
              aria-label="Digit 0"
            >
              <span className="font-mono-tabular text-xl sm:text-2xl font-semibold text-[#4A192C] underline decoration-[#FF85B3] decoration-2 underline-offset-4">
                0
              </span>
            </button>

            {/* Confirm */}
            <button
              type="button"
              onClick={() => verifyCode(entered)}
              className="h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] mx-auto rounded-full bg-gradient-to-br from-[#FF5C97] to-[#FF85B3] border border-[#FFD1E0] shadow-[0_4px_0_#C93B72,0_8px_20px_rgba(255,92,151,0.35)] active:translate-y-[3px] hover:brightness-105 transition-all flex items-center justify-center text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5C97]"
              aria-label="Submit passcode"
            >
              <Check className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </button>
          </div>

          <div className="mt-4 sm:mt-6 flex lg:hidden items-center justify-center">
            <button
              type="button"
              onClick={onOpenCustomize}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8255F] underline underline-offset-4 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Personalize this gift
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
