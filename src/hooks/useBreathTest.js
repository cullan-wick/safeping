import { useState, useCallback, useRef, useEffect } from 'react';
import { generateBac } from '../utils/bac';
import { BLOW_DURATION, PROCESSING_DURATION, COUNTDOWN_DURATION } from '../utils/constants';

const PHASES = ['idle', 'ready', 'countdown', 'blowing', 'processing', 'result'];

export function useBreathTest(threshold, demoMode) {
  const [phase, setPhase] = useState('idle');
  const [countdownValue, setCountdownValue] = useState(COUNTDOWN_DURATION);
  const [blowProgress, setBlowProgress] = useState(0);
  const [bacResult, setBacResult] = useState(null);
  const timerRef = useRef(null);
  const animFrameRef = useRef(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const startTest = useCallback(() => {
    cleanup();
    setBacResult(null);
    setBlowProgress(0);
    setCountdownValue(COUNTDOWN_DURATION);
    setPhase('ready');
  }, [cleanup]);

  const beginCountdown = useCallback(() => {
    setPhase('countdown');
    setCountdownValue(COUNTDOWN_DURATION);

    let count = COUNTDOWN_DURATION;
    const tick = () => {
      count -= 1;
      if (count <= 0) {
        setPhase('blowing');
        // Start blow animation
        const startTime = Date.now();
        const animateBlow = () => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(elapsed / BLOW_DURATION, 1);
          setBlowProgress(progress);

          if (progress < 1) {
            animFrameRef.current = requestAnimationFrame(animateBlow);
          } else {
            // Blowing complete, start processing
            setPhase('processing');
            timerRef.current = setTimeout(() => {
              const bac = generateBac(threshold, demoMode);
              setBacResult(bac);
              setPhase('result');
            }, PROCESSING_DURATION);
          }
        };
        animFrameRef.current = requestAnimationFrame(animateBlow);
      } else {
        setCountdownValue(count);
        timerRef.current = setTimeout(tick, 1000);
      }
    };
    timerRef.current = setTimeout(tick, 1000);
  }, [threshold, demoMode, cleanup]);

  const resetTest = useCallback(() => {
    cleanup();
    setPhase('idle');
    setBacResult(null);
    setBlowProgress(0);
    setCountdownValue(COUNTDOWN_DURATION);
  }, [cleanup]);

  return {
    phase,
    countdownValue,
    blowProgress,
    bacResult,
    startTest,
    beginCountdown,
    resetTest,
  };
}
