import { useEffect, useRef, useState } from 'react';
import { STACKED_AMBIGRAM_LOGO } from '../data/catalog';
import { computePreloaderPercent, shouldSkipPreloader } from '../utils/loaderLogic';
import { installAudioUnlockListeners, playLatchClick } from '../utils/soundFx';

interface ShowroomPreloaderProps {
  loadedAssets: number;
  totalAssets: number;
  onComplete: () => void;
}

export function ShowroomPreloader({
  loadedAssets,
  totalAssets,
  onComplete,
}: ShowroomPreloaderProps) {
  const [skipInitially] = useState(() => {
    if (typeof window === 'undefined') return true;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return shouldSkipPreloader(window.location.search, reduced);
  });

  const [phase, setPhase] = useState<'loading' | 'lifting' | 'done'>(
    skipInitially ? 'done' : 'loading'
  );
  const [displayPct, setDisplayPct] = useState<number>(skipInitially ? 100 : 12);
  const mountTimeRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : 0);
  const clickedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => installAudioUnlockListeners(), []);

  useEffect(() => {
    if (skipInitially) {
      onCompleteRef.current();
      return;
    }

    // Play mechanical latch click at 540ms right when the ambigram locks upright at 0deg
    const clickTimer = window.setTimeout(() => {
      if (!clickedRef.current) {
        clickedRef.current = true;
        playLatchClick();
      }
    }, 540);

    const targetPct = Math.max(24, computePreloaderPercent(loadedAssets, totalAssets));
    const tick = window.setInterval(() => {
      setDisplayPct((prev) => {
        if (prev >= targetPct) return prev;
        const step = Math.max(4, Math.ceil((targetPct - prev) * 0.35));
        return Math.min(targetPct, prev + step);
      });
    }, 36);

    return () => {
      window.clearTimeout(clickTimer);
      window.clearInterval(tick);
    };
  }, [loadedAssets, totalAssets, skipInitially]);

  useEffect(() => {
    if (skipInitially || phase !== 'loading') return;

    const allReady = totalAssets > 0 && loadedAssets >= totalAssets;
    const elapsed =
      typeof performance !== 'undefined' ? performance.now() - mountTimeRef.current : 500;
    const minDwellMs = 880;

    let liftTimer: number | undefined;
    let doneTimer: number | undefined;

    const startLift = () => {
      setDisplayPct(100);
      setPhase('lifting');
      doneTimer = window.setTimeout(() => {
        setPhase('done');
        onCompleteRef.current();
      }, 520);
    };

    if (allReady) {
      const waitMs = Math.max(100, minDwellMs - elapsed);
      liftTimer = window.setTimeout(startLift, waitMs);
    } else {
      liftTimer = window.setTimeout(startLift, 1250);
    }

    return () => {
      if (liftTimer !== undefined) window.clearTimeout(liftTimer);
      if (doneTimer !== undefined) window.clearTimeout(doneTimer);
    };
  }, [loadedAssets, totalAssets, phase, skipInitially]);

  if (phase === 'done') return null;

  return (
    <div
      data-testid="showroom-preloader"
      aria-busy={phase === 'loading'}
      aria-label="Loading PabePabe showroom"
      onClick={() => {
        if (!clickedRef.current) {
          clickedRef.current = true;
        }
        playLatchClick();
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white text-[#111111] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        phase === 'lifting' ? 'pointer-events-none -translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="flex flex-col items-center gap-6 px-6">
        <img
          src={STACKED_AMBIGRAM_LOGO}
          alt="PabePabe®"
          className="h-14 sm:h-16 w-auto object-contain brightness-0 pb-ambigram-drop-turn"
        />

        <div className="w-36 sm:w-44">
          <div className="h-[1px] w-full overflow-hidden bg-black/10">
            <div
              className="h-full w-full origin-left bg-[#111111] transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${Math.max(0.12, displayPct / 100)})` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
