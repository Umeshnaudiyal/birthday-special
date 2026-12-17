import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Lock,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  EXPERIENCE_STAGES,
  ExperienceStage,
  LIGHTING_MOODS,
  LightingMood,
} from '../types/gift';

interface ControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  currentStage: ExperienceStage;
  lightingMood: LightingMood;
  isMuted: boolean;
  onSelectStage: (stage: ExperienceStage) => void;
  onCycleMood: () => void;
  onOpenCustomize: () => void;
  onToggleMute: () => void;
  onRelock: () => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  collapsed,
  onToggleCollapse,
  currentStage,
  lightingMood,
  isMuted,
  onSelectStage,
  onCycleMood,
  onOpenCustomize,
  onToggleMute,
  onRelock,
}) => {
  const currentMoodMeta = LIGHTING_MOODS.find((m) => m.id === lightingMood) || LIGHTING_MOODS[0];

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center max-w-[96vw] pointer-events-none">
      {/* Collapse / Expand tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg rounded-b-md bg-white/85 backdrop-blur-md border border-[#F7B8CC] text-[11px] font-semibold text-[#7A3B52] shadow-sm hover:bg-[#FFF0F5] transition-colors cursor-pointer whitespace-nowrap"
        aria-expanded={!collapsed}
        title="Toggle controls (H)"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            Show Menu
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            Hide Menu
          </>
        )}
      </button>

      {/* Sleek single-bar stage navigator + multi-color mood & audio controls */}
      <div
        className={`pointer-events-auto transition-all duration-300 ease-out ${
          collapsed
            ? 'translate-y-24 opacity-0 pointer-events-none h-0 overflow-hidden'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-white/85 backdrop-blur-xl border border-[#F7B8CC]/80 shadow-[0_12px_32px_rgba(255,107,157,0.18)] max-w-[96vw] overflow-x-auto">
          {EXPERIENCE_STAGES.map((st) => {
            const isActive = st.id === currentStage;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStage(st.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FF5C97] to-[#FF85B3] text-white shadow-[0_4px_14px_rgba(255,92,151,0.35)]'
                    : 'text-[#7A3B52] hover:bg-[#FFE8F0] hover:text-[#4A192C]'
                }`}
              >
                <span className="font-mono-tabular text-[10px] opacity-85">
                  {st.stepNumber}
                </span>
                <span>{st.shortLabel}</span>
              </button>
            );
          })}

          <div className="w-px h-5 bg-[#F2C2D4] shrink-0 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={onCycleMood}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#7A3B52] hover:bg-[#FFE8F0] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Switch cherry blossom lighting mood"
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-[#F2A6C0] shrink-0"
              style={{ background: currentMoodMeta.swatch }}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{currentMoodMeta.label}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="w-8 h-8 rounded-xl text-[#7A3B52] hover:bg-[#FFE8F0] hover:text-[#4A192C] transition-colors flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Customize gift"
            title="Customize gift"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="w-8 h-8 rounded-xl text-[#7A3B52] hover:bg-[#FFE8F0] hover:text-[#4A192C] transition-colors flex items-center justify-center cursor-pointer shrink-0"
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onRelock}
            className="w-8 h-8 rounded-xl text-[#7A3B52] hover:bg-[#FFE8F0] hover:text-[#4A192C] transition-colors flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Lock gift screen"
            title="Lock gift screen"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
