import React, { useRef, useState, useEffect, useCallback } from 'react';
import Icon, { IconName } from '../../../shared/components/Icon';

export interface SwipeAction {
    label: string;
    icon?: IconName;
    onClick: () => void;
    variant?: 'default' | 'primary';
}

interface SwipeRevealActionsProps {
    children: React.ReactNode;
    /** Buttons shown behind the card when swiped left. Empty array disables swipe. */
    actions?: SwipeAction[];
    /** Completely skip gesture setup. */
    disabled?: boolean;
    /** Optional pass-through class for the outer relative wrapper. */
    className?: string;
}

// Layout constants kept at module scope so re-renders don't reallocate them.
const ACTION_WIDTH = 88;             // px — matches a comfortable thumb target
const OPEN_THRESHOLD = 48;           // px — how far left you must pull to "open"
const CLOSE_THRESHOLD_EXTRA = 48;    // px — how far right from open to "close"
const AXIS_LOCK_DELTA = 8;           // px — before committing a direction
const RUBBER_BAND_RESISTANCE = 0.3;  // multiplier past the limits
const SNAP_EASING = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * iOS-style "swipe-left to reveal actions" wrapper.
 *
 * - Horizontal swipe pulls the card leftward, exposing pinned action buttons.
 * - Axis-locks on first meaningful movement, so vertical scrolling stays smooth.
 * - Uses imperative DOM transforms during the gesture to avoid React re-renders
 *   (this is what makes it feel native on a phone).
 * - Tapping the revealed card, tapping outside, or pressing an action all
 *   snap the card closed with a spring-like ease.
 */
const SwipeRevealActions: React.FC<SwipeRevealActionsProps> = ({
    children,
    actions = [],
    disabled = false,
    className = '',
}) => {
    const totalWidth = ACTION_WIDTH * actions.length;
    const containerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    // React state only for things the UI branches on (aria / outside-close effect).
    const [revealed, setRevealed] = useState(false);

    // Gesture state lives entirely in refs so we never cause a re-render mid-drag.
    const startX = useRef(0);
    const startY = useRef(0);
    const axisRef = useRef<'x' | 'y' | null>(null);
    const baseOffsetRef = useRef(0);
    const currentXRef = useRef(0);
    const draggingRef = useRef(false);
    const revealedRef = useRef(false);

    const applyTransform = (x: number, animate: boolean) => {
        const el = cardRef.current;
        if (!el) return;
        el.style.transition = animate ? SNAP_EASING : 'none';
        el.style.transform = `translate3d(${x}px, 0, 0)`;
        currentXRef.current = x;
    };

    const snapClose = useCallback(() => {
        revealedRef.current = false;
        setRevealed(false);
        applyTransform(0, true);
    }, []);

    const snapOpen = useCallback(() => {
        revealedRef.current = true;
        setRevealed(true);
        applyTransform(-totalWidth, true);
    }, [totalWidth]);

    // Native touch listeners (non-passive on move so we can preventDefault the
    // browser's vertical-scroll behavior once we've committed to a horizontal drag).
    useEffect(() => {
        const el = cardRef.current;
        if (!el || disabled || actions.length === 0) return;

        const onTouchStart = (e: TouchEvent) => {
            if (e.touches.length !== 1) return;
            const t = e.touches[0];
            startX.current = t.clientX;
            startY.current = t.clientY;
            axisRef.current = null;
            baseOffsetRef.current = revealedRef.current ? -totalWidth : 0;
            draggingRef.current = true;
        };

        const onTouchMove = (e: TouchEvent) => {
            if (!draggingRef.current) return;
            const t = e.touches[0];
            if (!t) return;
            const dx = t.clientX - startX.current;
            const dy = t.clientY - startY.current;

            // Axis lock — whichever axis first clears the delta wins.
            if (!axisRef.current) {
                if (Math.abs(dx) < AXIS_LOCK_DELTA && Math.abs(dy) < AXIS_LOCK_DELTA) return;
                axisRef.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            }
            if (axisRef.current !== 'x') return;

            // We own the horizontal gesture now — stop the page from scrolling.
            if (e.cancelable) e.preventDefault();

            let x = baseOffsetRef.current + dx;
            if (x > 0) x = x * RUBBER_BAND_RESISTANCE;                       // rubber-band right
            if (x < -totalWidth) x = -totalWidth + (x + totalWidth) * RUBBER_BAND_RESISTANCE; // rubber-band left
            applyTransform(x, false);
        };

        const onTouchEnd = () => {
            if (!draggingRef.current) return;
            draggingRef.current = false;

            if (axisRef.current !== 'x') {
                // Vertical or null gesture — restore to base cleanly.
                applyTransform(baseOffsetRef.current, true);
                return;
            }

            const x = currentXRef.current;
            const wasRevealed = baseOffsetRef.current === -totalWidth;

            if (wasRevealed) {
                // Already open — pulling right past threshold closes it.
                if (x > -totalWidth + CLOSE_THRESHOLD_EXTRA) snapClose();
                else snapOpen();
            } else {
                // Was closed — pulling left past threshold opens it.
                if (x < -OPEN_THRESHOLD) snapOpen();
                else snapClose();
            }
        };

        el.addEventListener('touchstart', onTouchStart, { passive: true });
        el.addEventListener('touchmove', onTouchMove, { passive: false });
        el.addEventListener('touchend', onTouchEnd);
        el.addEventListener('touchcancel', onTouchEnd);
        return () => {
            el.removeEventListener('touchstart', onTouchStart);
            el.removeEventListener('touchmove', onTouchMove);
            el.removeEventListener('touchend', onTouchEnd);
            el.removeEventListener('touchcancel', onTouchEnd);
        };
    }, [disabled, actions.length, totalWidth, snapClose, snapOpen]);

    // Tap outside the card to close — otherwise you'd strand an open row.
    useEffect(() => {
        if (!revealed) return;
        const onDocDown = (e: TouchEvent | MouseEvent) => {
            const target = e.target as Node | null;
            if (!target) return;
            if (!containerRef.current?.contains(target)) snapClose();
        };
        document.addEventListener('touchstart', onDocDown, true);
        document.addEventListener('mousedown', onDocDown, true);
        return () => {
            document.removeEventListener('touchstart', onDocDown, true);
            document.removeEventListener('mousedown', onDocDown, true);
        };
    }, [revealed, snapClose]);

    // When revealed, the first tap on the card should dismiss, not navigate.
    // Using onClickCapture so we run BEFORE the child's onClick fires.
    const onClickCapture = (e: React.MouseEvent) => {
        if (revealedRef.current) {
            e.preventDefault();
            e.stopPropagation();
            snapClose();
        }
    };

    // When there are no actions, render children transparently — zero overhead.
    if (disabled || actions.length === 0) {
        return <>{children}</>;
    }

    return (
        <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
            {/* Action buttons pinned behind the card on the right edge */}
            <div
                className="absolute top-0 bottom-0 right-0 flex"
                style={{ width: totalWidth }}
                aria-hidden={!revealed}
            >
                {actions.map((a, i) => (
                    <button
                        key={`${a.label}-${i}`}
                        type="button"
                        tabIndex={revealed ? 0 : -1}
                        onClick={(e) => {
                            e.stopPropagation();
                            try { navigator.vibrate?.(12); } catch { /* noop */ }
                            a.onClick();
                            snapClose();
                        }}
                        className={[
                            'flex flex-col items-center justify-center gap-1',
                            'font-sans uppercase tracking-[0.1em] text-[10px] font-semibold',
                            'transition-colors',
                            a.variant === 'primary'
                                ? 'bg-text-primary text-surface active:bg-text-primary/90'
                                : 'bg-[#EBE7DF] text-text-primary border-l border-border active:bg-[#DFD9CC]',
                        ].join(' ')}
                        style={{ width: ACTION_WIDTH }}
                    >
                        {a.icon && <Icon name={a.icon} size="sm" />}
                        <span>{a.label}</span>
                    </button>
                ))}
            </div>

            {/* Foreground card — this is the element we translate */}
            <div
                ref={cardRef}
                onClickCapture={onClickCapture}
                className="relative will-animate"
                style={{ transform: 'translate3d(0, 0, 0)' }}
            >
                {children}
            </div>
        </div>
    );
};

export default SwipeRevealActions;
