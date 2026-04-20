import React, { memo, useMemo } from 'react';
import { Subtopic } from '../../../types';
import Icon from '../../../shared/components/Icon';
import ActionMenu, { ActionMenuItem } from './ActionMenu';
import { getCardAccent } from '../utils/cardAccent';

interface SubtopicItemProps {
    subtopic: Subtopic & { setLen: number; mcqCount?: number };
    index?: number;
    animationDelay?: number;
    isPinned?: boolean;
    onTogglePin?: (id: string) => void;
    onNavigate: (id: string) => void;
    onRename: (subtopic: Subtopic) => void;
    onDelete: (subtopic: Subtopic) => void;
}

/**
 * Compact editorial subtopic row.
 *
 * Same design language as TopicItem (accent stripe, index, uppercase kicker,
 * serif title, pill-rail stats) but in a denser single-row format so the
 * list feels like an organised index rather than a deck of cards.
 */
const SubtopicItem: React.FC<SubtopicItemProps> = memo(({
    subtopic,
    index,
    animationDelay = 0,
    isPinned = false,
    onTogglePin,
    onNavigate,
    onRename,
    onDelete,
}) => {
    const accent = useMemo(() => getCardAccent(subtopic.id), [subtopic.id]);

    const menuItems: ActionMenuItem[] = useMemo(() => {
        const base: ActionMenuItem[] = [
            { label: 'Rename', icon: 'edit-3', onClick: () => onRename(subtopic) },
        ];
        if (onTogglePin) {
            base.push({
                label: isPinned ? 'Unpin' : 'Pin to Top',
                icon: 'award',
                onClick: () => onTogglePin(subtopic.id),
            });
        }
        base.push({
            label: 'Delete',
            icon: 'trash-2',
            onClick: () => onDelete(subtopic),
            variant: 'danger',
            divider: true,
        });
        return base;
    }, [subtopic, isPinned, onRename, onDelete, onTogglePin]);

    const hasMcqStat = typeof subtopic.mcqCount === 'number' && subtopic.mcqCount > 0;

    return (
        <div
            onClick={() => onNavigate(subtopic.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(subtopic.id);
                }
            }}
            className="relative bg-surface border border-border rounded-none pl-5 pr-4 py-3.5 hover:bg-[#EBE7DF] active:bg-[#DFD9CC] transition-colors duration-200 cursor-pointer group slide-fade-in min-h-[72px]"
            style={{ animationDelay: `${animationDelay}ms` }}
        >
            <div
                className="absolute top-0 bottom-0 left-0 w-[3px] pointer-events-none"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    {/* Kicker */}
                    <div className="flex items-center gap-2 mb-1">
                        {typeof index === 'number' && (
                            <span className="font-serif font-semibold text-text-secondary tabular-nums text-[11px] leading-none">
                                {String(index).padStart(2, '0')}
                            </span>
                        )}
                        <span className="font-sans uppercase tracking-[0.14em] text-[9px] text-text-secondary font-semibold">
                            Subtopic
                        </span>
                        {isPinned && (
                            <span className="inline-flex items-center text-text-primary" title="Pinned">
                                <Icon name="award" size="sm" />
                            </span>
                        )}
                    </div>

                    {/* Title */}
                    <h4 className="text-[16px] font-serif font-medium text-text-primary leading-tight truncate">
                        {subtopic.name}
                    </h4>

                    {/* Stats pill rail */}
                    <div className="flex items-center gap-2 mt-1.5 font-sans uppercase tracking-[0.1em] text-[10px] text-text-secondary font-semibold">
                        <span className="inline-flex items-baseline gap-1">
                            <span className="tabular-nums text-text-primary">{subtopic.setLen}</span>
                            <span>Sets</span>
                        </span>
                        {hasMcqStat && (
                            <>
                                <span className="w-1 h-1 bg-border" aria-hidden="true" />
                                <span className="inline-flex items-baseline gap-1">
                                    <span className="tabular-nums text-text-primary">{subtopic.mcqCount}</span>
                                    <span>MCQs</span>
                                </span>
                            </>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0 -mr-1">
                    <div onClick={(e) => e.stopPropagation()}>
                        <ActionMenu items={menuItems} ariaLabel={`Actions for ${subtopic.name}`} />
                    </div>
                    <div className="w-6 h-6 flex items-center justify-center text-text-secondary group-hover:text-text-primary group-active:translate-x-0.5 transition-all">
                        <Icon name="chevron-right" size="sm" />
                    </div>
                </div>
            </div>
        </div>
    );
});

SubtopicItem.displayName = 'SubtopicItem';

export default SubtopicItem;
