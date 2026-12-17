import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Music, Play, RefreshCw, Square } from 'lucide-react';
import { CakeWishView } from './components/CakeWishView';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { FlowerGardenView } from './components/FlowerGardenView';
import { GiftBoxesView } from './components/GiftBoxesView';
import { LetterView } from './components/LetterView';
import { LoveGameView } from './components/LoveGameView';
import { MemoriesView } from './components/MemoriesView';
import { PasscodeGate } from './components/PasscodeGate';
import { PlaylistView } from './components/PlaylistView';
import { RoseRevealView } from './components/RoseRevealView';
import { SakuraBlossomLayer } from './components/SakuraBlossomLayer';
import { BirthdayStage } from './scene/BirthdayStage';
import {
  BOX_SURPRISE_ORDER,
  BoxSurpriseKey,
  DEFAULT_GIFT_CONFIG,
  ExperienceStage,
  GiftConfig,
  LIGHTING_MOODS,
  LightingMood,
  MIXTAPE_TRACKS,
  PhotoMemory,
} from './types/gift';
import { audioEngine } from './utils/audioEngine';

const STORAGE_KEY = 'keepsake_birthday_gift_v10_timeline';

function loadInitialGiftConfig(): GiftConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GIFT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<GiftConfig>;
    return {
      ...DEFAULT_GIFT_CONFIG,
      ...parsed,
      memories:
        Array.isArray(parsed.memories) && parsed.memories.length > 0
          ? parsed.memories
          : DEFAULT_GIFT_CONFIG.memories,
    };
  } catch {
    return DEFAULT_GIFT_CONFIG;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<BirthdayStage | null>(null);

  const [config, setConfig] = useState<GiftConfig>(loadInitialGiftConfig);
  const [stage, setStage] = useState<ExperienceStage>('passcode');
  const [lightingMood, setLightingMood] = useState<LightingMood>('aurora');
  const [hoveredBoxId, setHoveredBoxId] = useState<number | null>(null);
  // Maps each opened boxId (0..3) to the surprise it revealed in sequential order
  const [boxAssignments, setBoxAssignments] = useState<Partial<Record<number, BoxSurpriseKey>>>({});
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [candleLit, setCandleLit] = useState(true);
  const [wishMade, setWishMade] = useState(false);
  const [webglLost, setWebglLost] = useState(false);
  const [stageResetKey, setStageResetKey] = useState(0);

  // Music playlist state synced with Web Audio & 3D Spinning Vinyl LP
  const [isMuted, setIsMuted] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMemoryTunePlaying, setIsMemoryTunePlaying] = useState(false);
  const [trackElapsed, setTrackElapsed] = useState(0);
  const [trackDuration, setTrackDuration] = useState(MIXTAPE_TRACKS[0].durationSec);
  const [volume, setVolume] = useState(audioEngine.getVolume());
  const userStoppedAudioRef = useRef(false);

  const openedBoxIds = useMemo(() => Object.keys(boxAssignments).map(Number), [boxAssignments]);

  // Keep 3D stage informed of which gift boxes are unwrapped so their lids swing open with golden glow
  useEffect(() => {
    stageRef.current?.setOpenedBoxIds(openedBoxIds);
  }, [openedBoxIds]);

  const persistConfig = useCallback((next: GiftConfig) => {
    setConfig(next);
    stageRef.current?.updateGiftMedia(next.recipientName, next.portraitImageUrl);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors if user uploads large photos
    }
  }, []);

  const goToStage = useCallback((nextStage: ExperienceStage, triggerBurst = true) => {
    setStage(nextStage);
    stageRef.current?.setStage(nextStage, triggerBurst);
  }, []);

  const launchSurpriseKey = useCallback(
    (key: BoxSurpriseKey) => {
      if (key === 'memories') {
        audioEngine.pauseTrack();
        setIsMusicPlaying(false);
        stageRef.current?.setMusicPlaying(false);
        audioEngine.playShutterClick();
        if (!userStoppedAudioRef.current && !audioEngine.isMemoryAudioPlaying()) {
          audioEngine.startMemoryAudio('/memories/finally-we-met.m4a', setIsMemoryTunePlaying);
        }
        goToStage('memories', true);
      } else if (key === 'playlist') {
        userStoppedAudioRef.current = false;
        setIsMemoryTunePlaying(false);
        audioEngine.playUnlockChime();
        goToStage('playlist', true);
        audioEngine.playTrack(trackIndex);
        setIsMusicPlaying(true);
        stageRef.current?.setMusicPlaying(true);
      } else if (key === 'flowers') {
        goToStage('flowers', false);
      } else {
        audioEngine.playPaperRustle();
        goToStage('letter', true);
      }
    },
    [goToStage, trackIndex],
  );

  // Whichever unopened box is clicked next unveils the next surprise in exact sequence;
  // clicking an already opened box revisits its revealed surprise!
  const handleSelectGiftBox = useCallback(
    (boxId: number) => {
      setHoveredBoxId(null);
      stageRef.current?.setHoveredBoxExternal(null);

      const existingKey = boxAssignments[boxId];
      if (existingKey) {
        launchSurpriseKey(existingKey);
        return;
      }

      const revealedSet = new Set(Object.values(boxAssignments));
      const nextSurprise =
        BOX_SURPRISE_ORDER.find((key) => !revealedSet.has(key)) || 'memories';

      const nextAssignments: Partial<Record<number, BoxSurpriseKey>> = {
        ...boxAssignments,
        [boxId]: nextSurprise,
      };
      setBoxAssignments(nextAssignments);
      stageRef.current?.setOpenedBoxIds(Object.keys(nextAssignments).map(Number));
      launchSurpriseKey(nextSurprise);
    },
    [boxAssignments, launchSurpriseKey],
  );

  const handleToggleCandles = useCallback(() => {
    const blownOut = stageRef.current?.triggerCandleWish();
    if (blownOut) {
      setCandleLit(false);
      setWishMade(true);
      audioEngine.playCandleWish();
    } else {
      setCandleLit(true);
      audioEngine.playKeyClick(4);
    }
  }, []);

  // Stable refs for 3D raycast callbacks
  const boxSelectRef = useRef(handleSelectGiftBox);
  boxSelectRef.current = handleSelectGiftBox;

  const cakeClickRef = useRef(handleToggleCandles);
  cakeClickRef.current = handleToggleCandles;

  const currentStageRef = useRef(stage);
  currentStageRef.current = stage;

  const currentMoodRef = useRef(lightingMood);
  currentMoodRef.current = lightingMood;

  const openedIdsRef = useRef(openedBoxIds);
  openedIdsRef.current = openedBoxIds;

  // Mount isolated Three.js WebGL stage once
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    setWebglLost(false);
    const threeStage = new BirthdayStage(mountEl, config.recipientName, config.portraitImageUrl, {
      onHoverGiftBox: (id) => setHoveredBoxId(id),
      onSelectGiftBox: (id) => boxSelectRef.current(id),
      onClickCake: () => cakeClickRef.current(),
      onContextLost: () => setWebglLost(true),
      onContextRestored: () => setWebglLost(false),
    });
    stageRef.current = threeStage;

    threeStage.setOpenedBoxIds(openedIdsRef.current);
    if (currentStageRef.current !== 'passcode') {
      threeStage.setStage(currentStageRef.current, false);
    }
    threeStage.setLightingMood(currentMoodRef.current);

    return () => {
      threeStage.dispose();
      stageRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageResetKey]);

  // Auto-start "Finally We Met" from the very beginning (with first-gesture fallback for browser autoplay rules)
  useEffect(() => {
    audioEngine.startMemoryAudio('/memories/finally-we-met.m4a', (playing) => {
      setIsMemoryTunePlaying(playing);
    });

    const resumeOnFirstGesture = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-global-music-control]')) {
        return;
      }
      if (userStoppedAudioRef.current || audioEngine.isMemoryAudioPlaying()) {
        window.removeEventListener('click', resumeOnFirstGesture, true);
        window.removeEventListener('touchend', resumeOnFirstGesture, true);
        window.removeEventListener('keydown', resumeOnFirstGesture, true);
        return;
      }
      audioEngine.startMemoryAudio('/memories/finally-we-met.m4a', (playing) => {
        setIsMemoryTunePlaying(playing);
        if (playing) {
          window.removeEventListener('click', resumeOnFirstGesture, true);
          window.removeEventListener('touchend', resumeOnFirstGesture, true);
          window.removeEventListener('keydown', resumeOnFirstGesture, true);
        }
      });
    };

    window.addEventListener('click', resumeOnFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchend', resumeOnFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', resumeOnFirstGesture, { capture: true, passive: true });

    return () => {
      window.removeEventListener('click', resumeOnFirstGesture, true);
      window.removeEventListener('touchend', resumeOnFirstGesture, true);
      window.removeEventListener('keydown', resumeOnFirstGesture, true);
    };
  }, []);

  // Sync Web Audio progress updates, auto-advance track, & 3D spinning vinyl LP
  useEffect(() => {
    audioEngine.setProgressListener((elapsed, duration, playing) => {
      setTrackElapsed(elapsed);
      setTrackDuration(duration);
      setIsMusicPlaying(playing);
      stageRef.current?.setMusicPlaying(playing);
    });
    audioEngine.setTrackChangeListener((nextIdx) => {
      setTrackIndex(nextIdx);
    });
    return () => {
      audioEngine.setProgressListener(null);
      audioEngine.setTrackChangeListener(null);
    };
  }, []);

  // Keyboard shortcuts: 'Escape' closes customize drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape' && customizeOpen) {
        setCustomizeOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [customizeOpen]);

  const handleUnlock = () => {
    setBoxAssignments({});
    stageRef.current?.setOpenedBoxIds([]);
    if (!userStoppedAudioRef.current && !audioEngine.isMemoryAudioPlaying()) {
      audioEngine.startMemoryAudio('/memories/finally-we-met.m4a', setIsMemoryTunePlaying);
    }
    goToStage('boxes', true);
  };

  const handleResetBoxes = () => {
    audioEngine.playUnlockChime();
    setBoxAssignments({});
    stageRef.current?.setOpenedBoxIds([]);
    stageRef.current?.triggerCelebrationBurst(0, 1.4, 0.2);
  };

  const handleRelock = () => {
    audioEngine.pauseTrack();
    setIsMusicPlaying(false);
    stageRef.current?.setMusicPlaying(false);
    goToStage('passcode', false);
  };

  const handleCycleMood = () => {
    const idx = LIGHTING_MOODS.findIndex((m) => m.id === lightingMood);
    const nextMood = LIGHTING_MOODS[(idx + 1) % LIGHTING_MOODS.length].id;
    setLightingMood(nextMood);
    stageRef.current?.setLightingMood(nextMood);
    audioEngine.playKeyClick(idx + 2);
  };

  const handleTogglePlay = () => {
    const playing = audioEngine.toggleTrack(trackIndex);
    setIsMusicPlaying(playing);
    if (playing) {
      setIsMemoryTunePlaying(false);
      userStoppedAudioRef.current = false;
    } else {
      userStoppedAudioRef.current = true;
    }
    stageRef.current?.setMusicPlaying(playing);
  };

  const handleToggleMemoryTune = () => {
    if (!audioEngine.isMemoryAudioPlaying()) {
      userStoppedAudioRef.current = false;
      setIsMusicPlaying(false);
      stageRef.current?.setMusicPlaying(false);
      audioEngine.startMemoryAudio('/memories/finally-we-met.m4a', setIsMemoryTunePlaying);
    } else {
      const next = audioEngine.toggleMemoryAudio();
      setIsMemoryTunePlaying(next);
      userStoppedAudioRef.current = !next;
    }
  };

  const anySongPlaying = isMusicPlaying || isMemoryTunePlaying;

  const handleGlobalStopOrPlay = () => {
    if (isMusicPlaying) {
      audioEngine.pauseTrack();
      setIsMusicPlaying(false);
      stageRef.current?.setMusicPlaying(false);
      userStoppedAudioRef.current = true;
      return;
    }
    if (isMemoryTunePlaying) {
      audioEngine.toggleMemoryAudio();
      setIsMemoryTunePlaying(false);
      userStoppedAudioRef.current = true;
      return;
    }
    userStoppedAudioRef.current = false;
    if (stage === 'playlist') {
      const playing = audioEngine.toggleTrack(trackIndex);
      setIsMusicPlaying(playing);
      stageRef.current?.setMusicPlaying(playing);
    } else {
      audioEngine.startMemoryAudio('/memories/finally-we-met.m4a', setIsMemoryTunePlaying);
    }
  };

  const handleSelectTrack = (idx: number) => {
    userStoppedAudioRef.current = false;
    setIsMemoryTunePlaying(false);
    setTrackIndex(idx);
    audioEngine.playTrack(idx);
    setIsMusicPlaying(true);
    stageRef.current?.setMusicPlaying(true);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    audioEngine.setVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
      audioEngine.setMuted(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioEngine.setMuted(nextMuted);
  };

  const handleAddMemory = (memory: PhotoMemory) => {
    persistConfig({
      ...config,
      memories: [...config.memories, memory],
    });
  };

  const handleHoverBoxUI = (boxId: number | null) => {
    setHoveredBoxId(boxId);
    stageRef.current?.setHoveredBoxExternal(boxId);
  };

  const returnToBoxesHub = () => {
    audioEngine.playKeyClick(3);
    goToStage('boxes', true);
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#FFF4F7]">
      {/* Home screen romantic background photo behind the 3D Portrait Medallion */}
      {stage === 'passcode' && (
        <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
          <img
            src="/JoyfulGardenEmbrace.jpg"
            alt=""
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFF2F6]/20 via-transparent to-[#FFF5F8]/20" />
        </div>
      )}

      {/* Dedicated isolated live 3D WebGL canvas running across all full-screen stages */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-[1] w-full h-full"
        aria-label="Interactive 3D Birthday Surprise Stage"
      />

      {/* Falling Cherry Blossom Petals powered by sakura-js */}
      <SakuraBlossomLayer />

      {/* Graceful recovery fallback if browser interrupts WebGL */}
      {webglLost && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-[#FFF4F7] p-6">
          <div className="max-w-md rounded-2xl bg-white/90 border border-[#F7B8CC] p-7 text-center shadow-xl">
            <h2 className="font-display italic font-bold text-3xl text-[#4A192C]">
              3D Scene Paused
            </h2>
            <p className="text-sm text-[#7A3B52] mt-2 leading-relaxed">
              Your browser temporarily paused WebGL graphics. Tap below to resume the live 3D stage.
            </p>
            <button
              type="button"
              onClick={() => setStageResetKey((k) => k + 1)}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B9D] to-[#FF8FB8] text-xs font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer shadow-md"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Resume 3D Scene
            </button>
          </div>
        </div>
      )}

      {/* Window 1: Passcode Gate with live 3D swaying Portrait Medallion */}
      {stage === 'passcode' && (
        <PasscodeGate
          config={config}
          onUnlock={handleUnlock}
          onOpenCustomize={() => setCustomizeOpen(true)}
        />
      )}

      {/* Hub Stage (appears after unlock AND after each completed surprise!) */}
      {stage === 'boxes' && (
        <GiftBoxesView
          recipientName={config.recipientName}
          hoveredBoxId={hoveredBoxId}
          boxAssignments={boxAssignments}
          onHoverBox={handleHoverBoxUI}
          onSelectBox={handleSelectGiftBox}
          onResetBoxes={handleResetBoxes}
        />
      )}

      {/* Surprise 1: Full-Screen Retro Camera Memories Viewer → returns to 4 Gift Boxes Hub */}
      {stage === 'memories' && (
        <MemoriesView
          config={config}
          isMuted={isMuted}
          isMemoryTunePlaying={isMemoryTunePlaying}
          onToggleMemoryTune={handleToggleMemoryTune}
          onAddMemory={handleAddMemory}
          onBackToBoxes={returnToBoxesHub}
          onNextSection={returnToBoxesHub}
        />
      )}

      {/* Surprise 2: Full-Screen Music Playlist + 3D Spinning Vinyl LP → returns to 4 Gift Boxes Hub */}
      {stage === 'playlist' && (
        <PlaylistView
          config={config}
          trackIndex={trackIndex}
          isPlaying={isMusicPlaying}
          elapsed={trackElapsed}
          duration={trackDuration}
          volume={volume}
          onTogglePlay={handleTogglePlay}
          onSelectTrack={handleSelectTrack}
          onVolumeChange={handleVolumeChange}
          onBack={returnToBoxesHub}
          onNextSection={returnToBoxesHub}
        />
      )}

      {/* Surprise 3: Full-Screen Animated Midnight Blooming Flower Garden → returns to 4 Gift Boxes Hub */}
      {stage === 'flowers' && (
        <FlowerGardenView
          recipientName={config.recipientName}
          senderName={config.senderName}
          onBackToBoxes={returnToBoxesHub}
          onNextSection={returnToBoxesHub}
        />
      )}

      {/* Surprise 4 (Part 1): Full-Screen Heartfelt Letter → leads into Funny Love Game */}
      {stage === 'letter' && (
        <LetterView
          config={config}
          openedBoxes={openedBoxIds}
          onEditLetter={() => setCustomizeOpen(true)}
          onBack={returnToBoxesHub}
          onNextSection={() => {
            audioEngine.playKeyClick(5);
            goToStage('love_game', true);
          }}
        />
      )}

      {/* Surprise 4 (Part 1): Full-Screen Funny "Do You Love Me?" Game */}
      {stage === 'love_game' && (
        <LoveGameView
          recipientName={config.recipientName}
          onMiniBurst={() => stageRef.current?.triggerCelebrationBurst(0, 1.4, -0.4)}
          onBack={returnToBoxesHub}
          onSuccessYes={() => {
            goToStage('rose_reveal', true);
          }}
        />
      )}

      {/* Surprise 4 (Part 2): Full-Screen "I Love You Too" + 3D Blooming Velvet Rose */}
      {stage === 'rose_reveal' && (
        <RoseRevealView
          recipientName={config.recipientName}
          senderName={config.senderName}
          onSparkleBurst={() => {
            audioEngine.playRomanticChord();
            stageRef.current?.triggerCelebrationBurst(0, 1.9, 0);
          }}
          onNextCake={() => {
            audioEngine.playUnlockChime();
            goToStage('cake_wish', true);
          }}
        />
      )}

      {/* Surprise 4 (Grand Finale): Full-Screen Upgraded 2-Tier 3-Candle 3D Birthday Cake */}
      {stage === 'cake_wish' && (
        <CakeWishView
          recipientName={config.recipientName}
          candleLit={candleLit}
          wishMade={wishMade}
          onToggleCandles={handleToggleCandles}
          onFireworks={() => {
            audioEngine.playUnlockChime();
            stageRef.current?.triggerCelebrationBurst(0, 2.0, 0);
          }}
          onReplayAll={returnToBoxesHub}
        />
      )}

      {/* Floating Global Music Stop / Play Button (visible across ALL screens) */}
      <div
        data-global-music-control="true"
        className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 mb-[env(safe-area-inset-bottom)] flex items-center gap-1.5 sm:gap-2 pl-2.5 sm:pl-3 pr-1.5 sm:pr-2 py-1.5 rounded-full bg-white/92 backdrop-blur-md border border-[#F7B8CC] shadow-[0_8px_24px_rgba(184,37,95,0.2)]"
      >
        <Music
          className={`w-3.5 h-3.5 text-[#FF5C97] shrink-0 ${anySongPlaying ? 'animate-pulse' : ''}`}
          aria-hidden="true"
        />
        <span className="text-[11px] sm:text-xs font-semibold text-[#4A192C] max-w-[110px] sm:max-w-[150px] truncate">
          {isMusicPlaying
            ? MIXTAPE_TRACKS[trackIndex]?.title || 'Playlist'
            : 'Finally We Met'}
        </span>
        <button
          type="button"
          onClick={handleGlobalStopOrPlay}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${anySongPlaying
            ? 'bg-[#FF5C97] text-white hover:bg-[#E64980]'
            : 'bg-[#FFE8F0] text-[#B8255F] hover:bg-[#FFD6E5]'
            }`}
          aria-label={anySongPlaying ? 'Stop song' : 'Play song'}
          title={anySongPlaying ? 'Stop song' : 'Play song'}
        >
          {anySongPlaying ? (
            <>
              <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
              <span>Play</span>
            </>
          )}
        </button>
      </div>

      {/* Personalize Gift Drawer */}
      {customizeOpen && (
        <CustomizeDrawer
          config={config}
          onSave={persistConfig}
          onLockPreview={(next) => {
            persistConfig(next);
            handleRelock();
          }}
          onClose={() => setCustomizeOpen(false)}
        />
      )}
    </main>
  );
}
