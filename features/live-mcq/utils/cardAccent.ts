/**
 * Deterministic accent-stripe color for Live MCQ cards.
 *
 * Maps an entity ID to a muted, earthy hue that harmonises with the
 * cream/brown editorial theme. Keeping the palette small (6 values)
 * means the deck feels cohesive — like a magazine section divider —
 * while still giving each card its own subtle identity.
 *
 * Pure function, zero dependencies, safe to call during render.
 */

// Palette hand-picked for WCAG contrast against surface + background tones.
// Order matters only for deterministic rotation; all tones are roughly
// iso-luminant so no single topic stands out.
const ACCENTS: readonly string[] = [
    '#8A4F3A', // coffee (brand primary)
    '#5B6B4F', // muted olive
    '#4F6B6B', // dusty teal
    '#6B5B4F', // walnut
    '#8A6B5B', // terracotta
    '#5B4F6B', // muted plum
];

/**
 * Returns a stable accent color for a given ID.
 * Same ID -> same color across renders / sessions / devices.
 */
export function getCardAccent(id: string | undefined | null): string {
    if (!id) return ACCENTS[0];
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        // DJB2-style rolling hash; well-distributed for short UUID strings.
        hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0;
    }
    const idx = Math.abs(hash) % ACCENTS.length;
    return ACCENTS[idx];
}

export const ACCENT_PALETTE = ACCENTS;
