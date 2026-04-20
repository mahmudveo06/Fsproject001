import React, { memo, useMemo } from 'react';
import { Topic } from '../../../types';
import Icon from '../../../shared/components/Icon';
import ActionMenu, { ActionMenuItem } from './ActionMenu';
import { getCardAccent } from '../utils/cardAccent';

interface TopicItemProps {
    topic: Topic & { subtopicCount: number; mcqCount: number };
    /** 1-based editorial index shown at the top of the card. Optional. */
    index?: number;
    /** Per-card entry-animation delay (ms) for a soft staggered cascade. */
    animationDelay?: number;
    isPinned?: boolean;
    onTogglePin?: (id: string) => void;
    onNavigate: (id: string) => void;
    onRename: (topic: Topic) => void;
    onPractice: (id: string) => void;
    onExport: (id: string) => void;
    onDelete: (topic: Topic) => void;
}

/**
 * Editorial "magazine-cover" topic card.
 *
 * - Thin left accent stripe (deterministic per-topic color) anchors the card.
 * - Kicker row: editorial index + uppercase label + pin indicator + action menu.
 * - Serif title grows to fill available space; status chip only shows for empty.
 * - Bottom meta rail groups stats as compact pills with a chevron affordance.
 */
const TopicItem: React.FC<TopicItemProps> = memo(({
    topic,
    index,
    animationDelay = 0,
    isPinned = false,
    onTogglePin,
    onNavigate,
    onRename,
    onPractice,
    onExport,
    onDelete,
}) => {
    const accent = useMemo(() => getCardAccent(topic.id), [topic.id]);
    const isEmpty = topic.mcqCount === 0;

    const menuItems: ActionMenuItem[] = useMemo(() => {
        const base: ActionMenuItem[] = [
            { label: 'Practice All', icon: 'play', onClick: () => onPractice(topic.id), disabled: isEmpty },
            { label: 'Export PDF', icon: 'share', onClick: () => onExport(topic.id), disabled: isEmpty },
            { label: 'Rename', icon: 'edit-3', onClick: () => onRename(topic), divider: true },
        ];
        if (onTogglePin) {
            base.push({
                label: isPinned ? 'Unpin' : 'Pin to Top',
                icon: 'award',
                onClick: () => onTogglePin(topic.id),
            });
        }
        base.push({
            label: 'Delete',
            icon: 'trash-2',
            onClick: () => onDelete(topic),
            variant: 'danger',
            divider: true,
        });
        return base;
    }, [topic, isEmpty, isPinned, onPractice, onRename, onExport, onDelete, onTogglePin]);

    return (
        <div
            onClick={() => onNavigate(topic.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(topic.id);
                }
            }}
            className="relative group bg-surface border border-border rounded-none pl-6 pr-5 py-5 cursor-pointer hover:bg-[#EBE7DF] active:bg-[#DFD9CC] transition-colors duration-200 flex flex-col h-full slide-fade-in min-h-[160px]"
            style={{ animationDelay: `${animationDelay}ms` }}
        >
            {/* Left accent stripe — the signature editorial element */}
            <div
                className="absolute top-0 bottom-0 left-0 w-[3px] pointer-events-none"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
            />

            {/* Kicker row */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2 min-w-0">
                    {typeof index === 'number' && (
                        <span
                            className="font-serif font-semibold text-text-secondary tabular-nums text-[13px] leading-none tracking-tight"
                            aria-label={`Topic number ${index}`}
                        >
                            {String(index).padStart(2, '0')}
                        </span>
                    )}
                    <span className="font-sans uppercase tracking-[0.14em] text-[9px] text-text-secondary font-semibold">
                        Topic
                    </span>
                    {isPinned && (
                        <span
                            className="inline-flex items-center justify-center text-text-primary -ml-0.5"
                            title="Pinned to top"
                            aria-label="Pinned"
                        >
                            <Icon name="award" size="sm" />
                        </span>
                    )}
                </div>

                <div onClick={(e) => e.stopPropagation()} className="-mr-2">
                    <ActionMenu items={menuItems} ariaLabel={`Actions for ${topic.name}`} />
                </div>
            </div>

            {/* Title area (grows) */}
            <div className="mb-4 flex-grow">
                <h3 className="text-[19px] font-serif font-medium text-text-primary leading-[1.15] line-clamp-2 mb-2 text-pretty">
                    {topic.name}
                </h3>
                {isEmpty && (
                    <span className="inline-block font-sans uppercase tracking-[0.12em] text-[9px] font-semibold text-text-secondary bg-background border border-border px-2 py-0.5">
                        Empty
                    </span>
                )}
            </div>

            {/* Bottom meta rail */}
            <div className="flex items-center justify-between pt-3 border-t border-border/60 gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-wrap font-sans uppercase tracking-[0.1em] text-[10px] text-text-secondary font-semibold">
                    <span className="inline-flex items-baseline gap-1">
                        <span className="tabular-nums text-text-primary text-[12px]">{topic.subtopicCount}</span>
                        <span>Subs</span>
                    </span>
                    <span className="w-1 h-1 bg-border" aria-hidden="true" />
                    <span className="inline-flex items-baseline gap-1">
                        <span className="tabular-nums text-text-primary text-[12px]">{topic.mcqCount}</span>
                        <span>MCQs</span>
                    </span>
                </div>

                <div className="w-7 h-7 flex items-center justify-center text-text-secondary group-hover:text-text-primary group-active:translate-x-0.5 transition-all flex-shrink-0">
                    <Icon name="chevron-right" size="sm" />
                </div>
            </div>
        </div>
    );
});

TopicItem.displayName = 'TopicItem';

export default TopicItem;
