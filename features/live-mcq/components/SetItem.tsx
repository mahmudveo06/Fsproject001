import React, { memo, useMemo } from 'react';
import { MCQSet } from '../../../types';
import Icon from '../../../shared/components/Icon';
import ActionMenu, { ActionMenuItem } from './ActionMenu';
import SwipeRevealActions, { SwipeAction } from './SwipeRevealActions';
import { getCardAccent } from '../utils/cardAccent';

interface SetItemProps {
    set: MCQSet;
    index?: number;
    animationDelay?: number;
    isPinned?: boolean;
    onTogglePin?: (id: string) => void;
    onNavigate: (id: string) => void;
    onPractice: (id: string) => void;
    onExam: (id: string) => void;
    onExport: (id: string) => void;
    onRename: (set: MCQSet) => void;
    onArchive: (set: MCQSet) => void;
    onDelete: (set: MCQSet) => void;
}

// Heuristic: the average reader spends ~45s per MCQ when reasoning carefully;
// we round up so estimates never under-promise.
const estimateMinutes = (count: number) => Math.max(1, Math.round(count * 0.75));

// A small, friendly "N units ago" formatter. Falls back to a short date after a week.
const formatRelative = (ts: number): string => {
    const diff = Date.now() - ts;
    const m = 60_000, h = 60 * m, d = 24 * h;
    if (diff < m) return 'Just now';
    if (diff < h) return `${Math.max(1, Math.floor(diff / m))}m ago`;
    if (diff < d) return `${Math.floor(diff / h)}h ago`;
    if (diff < 7 * d) return `${Math.floor(diff / d)}d ago`;
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

// "New" if the set was created within the last 3 days and isn't archived.
const NEW_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * Hero MCQ set card — the most information-dense of the three.
 *
 * Adds on top of the shared editorial language:
 *  - Status badge (New / Archived / Empty).
 *  - Duration estimate pill derived from MCQ count.
 *  - Relative-time "updated" chip.
 *  - Swipe-left to reveal Practice / Exam quick actions.
 */
const SetItem: React.FC<SetItemProps> = memo(({
    set,
    index,
    animationDelay = 0,
    isPinned = false,
    onTogglePin,
    onNavigate,
    onPractice,
    onExam,
    onExport,
    onRename,
    onArchive,
    onDelete,
}) => {
    const hasMcqs = set.mcqs.length > 0;
    const accent = useMemo(() => (set.isArchived ? 'var(--color-border)' : getCardAccent(set.id)), [set.id, set.isArchived]);
    const isNew = !set.isArchived && hasMcqs && (Date.now() - set.createdAt) < NEW_WINDOW_MS;

    const menuItems: ActionMenuItem[] = useMemo(() => {
        const items: ActionMenuItem[] = [
            { label: 'Practice', icon: 'play', onClick: () => onPractice(set.id), disabled: !hasMcqs },
            { label: 'Exam', icon: 'clock', onClick: () => onExam(set.id), disabled: !hasMcqs },
            { label: 'Export PDF', icon: 'share', onClick: () => onExport(set.id), divider: true },
            { label: 'Rename', icon: 'edit-3', onClick: () => onRename(set) },
            { label: set.isArchived ? 'Unarchive' : 'Archive', icon: 'folder', onClick: () => onArchive(set) },
        ];
        if (onTogglePin) {
            items.push({
                label: isPinned ? 'Unpin' : 'Pin to Top',
                icon: 'award',
                onClick: () => onTogglePin(set.id),
            });
        }
        items.push({
            label: 'Delete',
            icon: 'trash-2',
            onClick: () => onDelete(set),
            variant: 'danger',
            divider: true,
        });
        return items;
    }, [set, hasMcqs, isPinned, onPractice, onExam, onExport, onRename, onArchive, onDelete, onTogglePin]);

    const swipeActions: SwipeAction[] = useMemo(() => {
        if (!hasMcqs) return [];
        return [
            { label: 'Practice', icon: 'play', onClick: () => onPractice(set.id), variant: 'default' },
            { label: 'Exam', icon: 'clock', onClick: () => onExam(set.id), variant: 'primary' },
        ];
    }, [hasMcqs, onPractice, onExam, set.id]);

    const badge = set.isArchived
        ? { label: 'Archived', tone: 'muted' as const }
        : !hasMcqs
            ? { label: 'Empty', tone: 'muted' as const }
            : isNew
                ? { label: 'New', tone: 'accent' as const }
                : null;

    return (
        <SwipeRevealActions actions={swipeActions}>
            <div
                onClick={() => onNavigate(set.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onNavigate(set.id);
                    }
                }}
                className="relative bg-background border border-border rounded-none pl-5 pr-4 py-4 cursor-pointer hover:bg-[#EBE7DF] active:bg-[#DFD9CC] transition-colors duration-200 group slide-fade-in min-h-[84px]"
                style={{ animationDelay: `${animationDelay}ms` }}
            >
                {/* Accent stripe — dim for archived sets so they visually recede */}
                <div
                    className="absolute top-0 bottom-0 left-0 w-[3px] pointer-events-none"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                />

                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        {/* Kicker: index + kind + status badge + pin */}
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            {typeof index === 'number' && (
                                <span className="font-serif font-semibold text-text-secondary tabular-nums text-[11px] leading-none">
                                    {String(index).padStart(2, '0')}
                                </span>
                            )}
                            <span className="font-sans uppercase tracking-[0.14em] text-[9px] text-text-secondary font-semibold">
                                Set
                            </span>
                            {badge && (
                                <span
                                    className={[
                                        'inline-flex items-center font-sans uppercase tracking-[0.12em] text-[9px] font-semibold px-1.5 py-[2px] border leading-none',
                                        badge.tone === 'accent'
                                            ? 'bg-text-primary text-surface border-text-primary'
                                            : 'bg-surface text-text-secondary border-border',
                                    ].join(' ')}
                                >
                                    {badge.label}
                                </span>
                            )}
                            {isPinned && (
                                <span className="inline-flex items-center text-text-primary" title="Pinned">
                                    <Icon name="award" size="sm" />
                                </span>
                            )}
                        </div>

                        {/* Title */}
                        <h3
                            className={[
                                'text-[17px] font-serif font-medium leading-tight truncate',
                                set.isArchived ? 'text-text-secondary' : 'text-text-primary',
                            ].join(' ')}
                        >
                            {set.name}
                        </h3>

                        {/* Meta pill rail */}
                        <div className="flex items-center gap-2 mt-1.5 font-sans uppercase tracking-[0.1em] text-[10px] text-text-secondary font-semibold flex-wrap">
                            <span className="inline-flex items-center gap-1">
                                <Icon name="list" size="sm" />
                                <span className="tabular-nums text-text-primary">{set.mcqs.length}</span>
                                <span>MCQs</span>
                            </span>
                            {hasMcqs && (
                                <>
                                    <span className="w-1 h-1 bg-border" aria-hidden="true" />
                                    <span className="inline-flex items-center gap-1">
                                        <Icon name="clock" size="sm" />
                                        <span className="tabular-nums text-text-primary">~{estimateMinutes(set.mcqs.length)}m</span>
                                    </span>
                                </>
                            )}
                            <span className="w-1 h-1 bg-border" aria-hidden="true" />
                            <span>{formatRelative(set.updatedAt)}</span>
                        </div>
                    </div>

                    {/* Right action column */}
                    <div className="flex items-center gap-1 flex-shrink-0 -mr-1">
                        <div onClick={(e) => e.stopPropagation()}>
                            <ActionMenu items={menuItems} ariaLabel={`Actions for ${set.name}`} />
                        </div>
                        <div className="w-6 h-6 flex items-center justify-center text-text-secondary group-hover:text-text-primary group-active:translate-x-0.5 transition-all">
                            <Icon name="chevron-right" size="sm" />
                        </div>
                    </div>
                </div>
            </div>
        </SwipeRevealActions>
    );
});

SetItem.displayName = 'SetItem';

export default SetItem;
