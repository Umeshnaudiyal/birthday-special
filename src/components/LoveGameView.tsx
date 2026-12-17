import React, { useState } from 'react';
import { ArrowLeft, Heart, Sparkles } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface LoveGameViewProps {
  recipientName: string;
  onMiniBurst: () => void;
  onBack: () => void;
  onSuccessYes: () => void;
}

interface Pos {
  x: number; // percentage 18..82
  y: number; // percentage 22..78
}

const YES_CHASE_MESSAGES = [
  { emoji: '😜💨', text: 'Why too fast?! Chase me first!' },
  { emoji: '😂🏃‍♀️', text: 'Whoa, eager much?! Catch me over here!' },
  { emoji: '😝💖', text: 'Almost had me! Keep chasing!' },
  { emoji: '🤣🦋', text: 'Hehe too slow! Come catch me again!' },
  { emoji: '😘🎯', text: 'Okay okay... ONE more catch and I’m all yours!' },
];

const NO_PLEA_MESSAGES = [
  { emoji: '🥺💔', text: 'Why?! Please don’t press No!' },
  { emoji: '😭🙏', text: 'Wait really?! Please don’t do this to me!' },
  { emoji: '😢💗', text: 'My heart is melting into pieces... say Yes!' },
  { emoji: '🥺👉👈', text: 'Four times No?! Look what’s happening to the buttons!' },
  { emoji: '😂💖', text: 'No is shrinking away! Just click the giant YES!' },
  { emoji: '🙈🌹', text: 'Too tiny to say No anymore! Click YES!' },
];

// Curated attention-grabbing positions across the arena so buttons move boldly yet stay 100% visible
const ARENA_SPOTS: Pos[] = [
  { x: 24, y: 28 },
  { x: 76, y: 28 },
  { x: 50, y: 24 },
  { x: 22, y: 72 },
  { x: 78, y: 72 },
  { x: 50, y: 74 },
  { x: 30, y: 50 },
  { x: 70, y: 50 },
];

function pickDistinctSpot(current: Pos, other: Pos, seed: number): Pos {
  const candidates = ARENA_SPOTS.filter((spot) => {
    const distCurr = Math.hypot(spot.x - current.x, spot.y - current.y);
    const distOther = Math.hypot(spot.x - other.x, spot.y - other.y);
    return distCurr > 22 && distOther > 22;
  });
  if (candidates.length === 0) {
    return ARENA_SPOTS[seed % ARENA_SPOTS.length];
  }
  return candidates[seed % candidates.length];
}

export const LoveGameView: React.FC<LoveGameViewProps> = ({
  recipientName,
  onMiniBurst,
  onBack,
  onSuccessYes,
}) => {
  const [yesAttempts, setYesAttempts] = useState(0);
  const [noAttempts, setNoAttempts] = useState(0);
  const [yesPos, setYesPos] = useState<Pos>({ x: 36, y: 54 });
  const [noPos, setNoPos] = useState<Pos>({ x: 66, y: 54 });
  const [moodEmoji, setMoodEmoji] = useState('🥰💖');
  const [speechText, setSpeechText] = useState(
    `Be honest, ${recipientName}... do you love me?`,
  );

  // YES grows on every NO attempt (and subtly on each YES chase!)
  const yesScale = Math.min(2.05, 1 + noAttempts * 0.16 + yesAttempts * 0.05);

  // NO shrinks progressively on each attempt, shrinking dramatically after 4 NOs!
  const noScale =
    noAttempts === 0
      ? 1
      : noAttempts < 4
        ? Math.max(0.66, 1 - noAttempts * 0.11)
        : Math.max(0.28, 0.56 - (noAttempts - 4) * 0.1);

  const handleClickYes = () => {
    // On the 6th attempt (yesAttempts === 5), YES is finally captured!
    if (yesAttempts >= 5) {
      audioEngine.playRomanticChord();
      onSuccessYes();
      return;
    }

    const nextCount = yesAttempts + 1;
    setYesAttempts(nextCount);
    audioEngine.playPlayfulBoing(nextCount);
    onMiniBurst();

    const msg = YES_CHASE_MESSAGES[nextCount - 1] || YES_CHASE_MESSAGES[YES_CHASE_MESSAGES.length - 1];
    setMoodEmoji(msg.emoji);
    setSpeechText(msg.text);

    // Move YES to a fresh attention-grabbing position
    setYesPos((prev) => pickDistinctSpot(prev, noPos, nextCount * 3 + noAttempts));
  };

  const handleClickNo = () => {
    const nextNo = noAttempts + 1;
    setNoAttempts(nextNo);
    audioEngine.playErrorTone();

    const msg = NO_PLEA_MESSAGES[Math.min(nextNo - 1, NO_PLEA_MESSAGES.length - 1)];
    setMoodEmoji(msg.emoji);
    setSpeechText(msg.text);

    // Reposition NO playfully to grab attention while shrinking it & growing YES
    setNoPos((prev) => pickDistinctSpot(prev, yesPos, nextNo * 5 + yesAttempts + 2));
  };

  return (
    <section
      className="fixed inset-0 z-20 flex flex-col justify-between px-4 sm:px-8 pt-6 pb-24"
      aria-label="Do You Love Me Game"
    >
      {/* Top Bar */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#7A3B52] hover:bg-[#FFF0F5] transition-colors cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Gift Boxes</span>
        </button>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-xs font-semibold text-[#B8255F] shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#FF5C97]" aria-hidden="true" />
          <span>
            {yesAttempts > 0
              ? `YES Chase: ${yesAttempts} / 6`
              : noAttempts > 0
                ? `No Attempts: ${noAttempts} 🥺`
                : 'A Very Important Question'}
          </span>
        </div>
      </div>

      {/* Main Playful Full-Screen Arena */}
      <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col items-center justify-center py-4">
        <div className="text-center mb-4">
          <div className="text-5xl sm:text-6xl mb-2 select-none" aria-hidden="true">
            {moodEmoji}
          </div>
          <h1 className="font-display italic font-bold text-4xl sm:text-6xl lg:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-[#D6336C] via-[#FF5C97] to-[#E87A90] leading-tight">
            Do you love me?
          </h1>

          {/* Dynamic Funny Teasing / Pleading Speech Bubble */}
          <div
            className="mt-3 sm:mt-4 inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-[#F7B8CC] shadow-[0_10px_28px_rgba(255,107,157,0.16)] text-xs sm:text-base font-semibold text-[#4A192C]"
            role="status"
            aria-live="polite"
          >
            <span>{speechText}</span>
          </div>
        </div>

        {/* Full-Width Interactive Button Chase Stage */}
        <div className="relative w-full flex-1 min-h-[240px] max-h-[420px] rounded-3xl bg-white/75 backdrop-blur-xl border border-[#F7B8CC] shadow-[0_20px_50px_rgba(255,107,157,0.16)] overflow-hidden">
          <div className="h-[3px] w-full bg-aurora-ribbon" aria-hidden="true" />

          {/* Playful YES Button (dodges 5 times, grows bigger, succeeds on 6th click!) */}
          <button
            type="button"
            onClick={handleClickYes}
            style={{
              left: `${yesPos.x}%`,
              top: `${yesPos.y}%`,
              transform: `translate(-50%, -50%) scale(${yesScale})`,
            }}
            className="absolute z-20 inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF4D94] via-[#FF6EB4] to-[#FF8FB8] text-white font-bold text-base sm:text-lg shadow-[0_10px_28px_rgba(255,92,168,0.42)] border border-white/60 hover:brightness-105 transition-all duration-300 ease-out cursor-pointer whitespace-nowrap"
          >
            <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>{yesAttempts >= 5 ? 'YES! Catch Me Now 💖' : 'YES 💖'}</span>
          </button>

          {/* Playful NO Button (moves & shrinks smaller on each attempt, tiny after 4 NOs!) */}
          <button
            type="button"
            onClick={handleClickNo}
            style={{
              left: `${noPos.x}%`,
              top: `${noPos.y}%`,
              transform: `translate(-50%, -50%) scale(${noScale})`,
              opacity: Math.max(0.55, 1 - noAttempts * 0.08),
            }}
            className="absolute z-10 inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-[#FFF0F5] border border-[#F2B5C8] text-[#7A3B52] font-semibold text-sm sm:text-base hover:bg-[#FFE3ED] transition-all duration-300 ease-out cursor-pointer whitespace-nowrap"
          >
            <span>No 🥺</span>
          </button>

          {/* Subtle playful hint at bottom of arena */}
          <p className="absolute bottom-3 inset-x-0 text-center text-[11px] font-medium text-[#8C4A63] pointer-events-none px-4">
            {yesAttempts >= 5
              ? 'One final click on YES unlocks your romantic surprise! 🌸'
              : 'Try clicking YES or NO — see what happens! 😜'}
          </p>
        </div>
      </div>

      <div className="h-2" aria-hidden="true" />
    </section>
  );
};
