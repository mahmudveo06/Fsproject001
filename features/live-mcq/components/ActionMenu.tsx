import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Icon, { IconName } from '../../../shared/components/Icon';

export interface ActionMenuItem {
    label: string;
    icon?: IconName;
    onClick: () => void;
    variant?: 'default' | 'danger';
    disabled?: boolean;
    divider?: boolean; // render top divider before this item
}

interface ActionMenuProps {
    items: ActionMenuItem[];
    /** Additional classes for the trigger button (hover / color overrides) */
    triggerClassName?: string;
    /** Override the default three-dot icon */
    triggerIcon?: IconName;
    /** Accessible label for the trigger */
    ariaLabel?: string;
    /** Alignment of the menu relative to the trigger */
    align?: 'right' | 'left';
    /** Render the menu above the trigger instead of below (auto-flipped on overflow regardless) */
    placement?: 'auto' | 'bottom' | 'top';
    /** Min width of the dropdown in px */
    minWidth?: number;
}

// Tiny haptic helper — mobile only, falls back silently on desktop/unsupported devices.
const haptic = (ms = 10) => {
    try { navigator.vibrate?.(ms); } catch {}
};

// Single-open coordinator: only ONE ActionMenu may be open at a time across the app.
// Using a module-level store avoids the brittle document-level click listeners on parent pages.
const openRegistry = new Set<() => void>();
const registerClose = (closeFn: () => void) => {
    openRegistry.add(closeFn);
    return () => openRegistry.delete(closeFn);
};
const closeAllExcept = (exceptFn?: () => void) => {
    openRegistry.forEach(fn => { if (fn !== exceptFn) fn(); });
};

const MENU_OFFSET = 8;      // gap between trigger and menu
const EDGE_PADDING = 12;    // minimum distance from viewport edges

const ActionMenu: React.FC<ActionMenuProps> = ({
    items,
    triggerClassName = '',
    triggerIcon = 'more-vertical',
    ariaLabel = 'More actions',
    align = 'right',
    placement = 'auto',
    minWidth = 180,
}) => {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState<{ top: number; left: number; width: number; placeAbove: boolean } | null>(null);

    const close = useCallback(() => setIsOpen(false), []);

    const computeCoords = useCallback(() => {
        if (!triggerRef.current) return;
        const trg = triggerRef.current.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        // Estimated menu height: 44px per item + small padding. Use actual when available.
        const estHeight = (menuRef.current?.offsetHeight) || (items.length * 44 + 8);
        const estWidth = Math.max(minWidth, (menuRef.current?.offsetWidth) || minWidth);

        // Vertical placement: prefer below unless bottom space is insufficient and top has more.
        const spaceBelow = vh - trg.bottom - EDGE_PADDING;
        const spaceAbove = trg.top - EDGE_PADDING;
        let placeAbove = false;
        if (placement === 'top') placeAbove = true;
        else if (placement === 'auto' && spaceBelow < estHeight && spaceAbove > spaceBelow) placeAbove = true;

        const top = placeAbove
            ? Math.max(EDGE_PADDING, trg.top - MENU_OFFSET - estHeight)
            : trg.bottom + MENU_OFFSET;

        // Horizontal placement: align to trigger edge, clamp to viewport.
        let left: number;
        if (align === 'right') {
            left = trg.right - estWidth;
        } else {
            left = trg.left;
        }
        left = Math.max(EDGE_PADDING, Math.min(left, vw - estWidth - EDGE_PADDING));

        setCoords({ top, left, width: estWidth, placeAbove });
    }, [align, items.length, minWidth, placement]);

    // Keep position fresh while open if viewport changes (orientation, scroll, keyboard).
    useLayoutEffect(() => {
        if (!isOpen) return;
        computeCoords();
        // After first render the menu's real size is known — recompute once for pixel-perfect position.
        const raf = requestAnimationFrame(() => computeCoords());
        return () => cancelAnimationFrame(raf);
    }, [isOpen, computeCoords]);

    useEffect(() => {
        if (!isOpen) return;
        const onViewportChange = () => computeCoords();
        window.addEventListener('resize', onViewportChange);
        window.addEventListener('scroll', onViewportChange, true);
        return () => {
            window.removeEventListener('resize', onViewportChange);
            window.removeEventListener('scroll', onViewportChange, true);
        };
    }, [isOpen, computeCoords]);

    // Register this menu in the global "only one open" coordinator.
    useEffect(() => {
        if (!isOpen) return;
        const unregister = registerClose(close);
        return unregister;
    }, [isOpen, close]);

    // Close on Escape for keyboard users.
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, close]);

    const handleTriggerClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isOpen) {
            close();
        } else {
            closeAllExcept(close);
            haptic(8);
            setIsOpen(true);
        }
    };

    const handleItemClick = (e: React.MouseEvent, item: ActionMenuItem) => {
        e.preventDefault();
        e.stopPropagation();
        if (item.disabled) return;
        haptic(10);
        close();
        // Defer action slightly so the close animation can start; feels snappier on mobile.
        requestAnimationFrame(() => item.onClick());
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        close();
    };

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onClick={handleTriggerClick}
                aria-label={ariaLabel}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                className={
                    triggerClassName ||
                    'w-9 h-9 flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-[#EBE7DF] active:bg-[#DFD9CC] transition-colors rounded-none border border-transparent hover:border-border'
                }
            >
                <Icon name={triggerIcon} size="sm" />
            </button>

            {isOpen && coords && createPortal(
                <div
                    className="fixed inset-0 z-[9999]"
                    // Transparent scrim that captures all outside taps without blocking visual content.
                    onClick={handleBackdropClick}
                    onContextMenu={handleBackdropClick}
                    onTouchStart={(e) => e.stopPropagation()}
                >
                    <div
                        ref={menuRef}
                        role="menu"
                        aria-orientation="vertical"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            position: 'fixed',
                            top: coords.top,
                            left: coords.left,
                            minWidth: coords.width,
                            transformOrigin: coords.placeAbove ? 'bottom right' : 'top right',
                        }}
                        className="bg-surface border border-border shadow-[0_8px_24px_rgba(0,0,0,0.12)] rounded-none overflow-hidden animate-in fade-in zoom-in-95 duration-150 will-animate"
                    >
                        {items.map((item, idx) => (
                            <React.Fragment key={`${item.label}-${idx}`}>
                                {item.divider && idx > 0 && (
                                    <div className="h-px bg-border" aria-hidden="true" />
                                )}
                                <button
                                    type="button"
                                    role="menuitem"
                                    disabled={item.disabled}
                                    onClick={(e) => handleItemClick(e, item)}
                                    className={[
                                        'w-full flex items-center gap-3 px-4 min-h-[46px] py-3 text-left',
                                        'font-sans uppercase tracking-[0.12em] text-[11px] font-semibold',
                                        'transition-colors select-none',
                                        item.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
                                        item.variant === 'danger'
                                            ? 'text-text-primary hover:bg-text-primary hover:text-surface active:bg-text-primary active:text-surface'
                                            : 'text-text-primary hover:bg-[#EBE7DF] active:bg-[#DFD9CC]',
                                    ].join(' ')}
                                >
                                    {item.icon && (
                                        <span className={item.variant === 'danger' ? 'opacity-80' : 'text-text-secondary'}>
                                            <Icon name={item.icon} size="sm" />
                                        </span>
                                    )}
                                    <span className="flex-1">{item.label}</span>
                                </button>
                            </React.Fragment>
                        ))}
                    </div>
                </div>,
                document.body
            )}
        </>
    );
};

export default ActionMenu;
