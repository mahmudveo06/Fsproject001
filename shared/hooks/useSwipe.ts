import { useRef, useCallback } from 'react';
import type { TouchEvent } from 'react';

interface UseSwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  /** Minimum horizontal distance (px) to be considered a swipe */
  threshold?: number;
  /** Maximum vertical drift (px) allowed while still counting as horizontal swipe */
  restraint?: number;
  /** Maximum time (ms) for the gesture */
  allowedTime?: number;
  /** Disable the swipe handlers entirely */
  disabled?: boolean;
}

/**
 * Lightweight touch-swipe detector optimized for mobile MCQ navigation.
 * Returns props to spread on any container. Safe on desktop (no-op for mouse).
 */
export const useSwipe = ({
  onSwipeLeft,
  onSwipeRight,
  threshold = 60,
  restraint = 80,
  allowedTime = 600,
  disabled = false,
}: UseSwipeOptions) => {
  const startX = useRef(0);
  const startY = useRef(0);
  const startTime = useRef(0);
  const active = useRef(false);

  const onTouchStart = useCallback((e: TouchEvent) => {
    if (disabled) return;
    const t = e.touches[0];
    if (!t) return;
    startX.current = t.clientX;
    startY.current = t.clientY;
    startTime.current = Date.now();
    active.current = true;
  }, [disabled]);

  const onTouchEnd = useCallback((e: TouchEvent) => {
    if (disabled || !active.current) return;
    active.current = false;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - startX.current;
    const dy = t.clientY - startY.current;
    const dt = Date.now() - startTime.current;
    if (dt > allowedTime) return;
    if (Math.abs(dx) >= threshold && Math.abs(dy) <= restraint) {
      if (dx < 0) onSwipeLeft?.();
      else onSwipeRight?.();
    }
  }, [disabled, onSwipeLeft, onSwipeRight, threshold, restraint, allowedTime]);

  const onTouchCancel = useCallback(() => {
    active.current = false;
  }, []);

  return { onTouchStart, onTouchEnd, onTouchCancel };
};

export default useSwipe;
