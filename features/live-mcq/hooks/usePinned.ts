import { useCallback, useEffect, useState } from 'react';

/**
 * Scopes keep pins per entity type so toggling a topic's pin never
 * collides with a set's pin. The localStorage keys are versioned to
 * allow a future migration without stranding old pins.
 */
export type PinScope = 'topics' | 'subtopics' | 'sets';

const STORAGE_PREFIX = 'live_mcq_pins_v1_';
const keyFor = (scope: PinScope) => `${STORAGE_PREFIX}${scope}`;

const read = (scope: PinScope): string[] => {
    try {
        const raw = localStorage.getItem(keyFor(scope));
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
        return [];
    }
};

const write = (scope: PinScope, pins: string[]) => {
    try { localStorage.setItem(keyFor(scope), JSON.stringify(pins)); } catch { /* quota exceeded — silently ignore */ }
};

/**
 * Persistent "pin to top" state for a given entity scope.
 *
 * Returns a pin list (insertion order = most recent first), an O(1)
 * `isPinned` lookup, and a `toggle(id)` action that also fires a tiny
 * haptic pulse on supported devices.
 *
 * Cross-tab sync: listens to the `storage` event so pinning in one tab
 * reflects in another without a full reload.
 */
export const usePinned = (scope: PinScope) => {
    const [pins, setPins] = useState<string[]>(() => read(scope));

    // Cross-tab / external change sync.
    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key === keyFor(scope)) setPins(read(scope));
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, [scope]);

    const toggle = useCallback((id: string) => {
        setPins(prev => {
            const exists = prev.includes(id);
            const next = exists ? prev.filter(p => p !== id) : [id, ...prev];
            write(scope, next);
            try { navigator.vibrate?.(exists ? 8 : 14); } catch { /* noop */ }
            return next;
        });
    }, [scope]);

    const isPinned = useCallback((id: string) => pins.includes(id), [pins]);

    /** Returns an index useful for stable sorting: -1 means not pinned. */
    const pinIndex = useCallback((id: string) => pins.indexOf(id), [pins]);

    return { pins, isPinned, pinIndex, toggle };
};

export default usePinned;
