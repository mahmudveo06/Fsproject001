import React, { memo, useMemo } from 'react';
import { Topic } from '../../../types';
import Icon from '../../../shared/components/Icon';
import ActionMenu, { ActionMenuItem } from './ActionMenu';

interface TopicItemProps {
    topic: Topic & { subtopicCount: number; mcqCount: number };
    onNavigate: (id: string) => void;
    onRename: (topic: Topic) => void;
    onPractice: (id: string) => void;
    onExport: (id: string) => void;
    onDelete: (topic: Topic) => void;
}

const TopicItem: React.FC<TopicItemProps> = memo(({
    topic,
    onNavigate,
    onRename,
    onPractice,
    onExport,
    onDelete,
}) => {
    const menuItems: ActionMenuItem[] = useMemo(() => [
        { label: 'Practice', icon: 'play', onClick: () => onPractice(topic.id) },
        { label: 'Rename', icon: 'edit-3', onClick: () => onRename(topic) },
        { label: 'Export PDF', icon: 'share', onClick: () => onExport(topic.id) },
        { label: 'Delete', icon: 'trash-2', onClick: () => onDelete(topic), variant: 'danger', divider: true },
    ], [topic, onPractice, onRename, onExport, onDelete]);

    return (
        <div
            onClick={() => onNavigate(topic.id)}
            className="relative group bg-surface border border-border p-5 transition-colors duration-300 cursor-pointer hover:bg-[#EBE7DF] flex flex-col h-full rounded-none shadow-none"
        >
            <div className="flex items-start justify-between mb-4 relative z-10">
                {/* Avatar */}
                <div className="w-10 h-10 border border-border bg-background text-text-primary flex items-center justify-center font-serif text-lg font-medium transition-colors duration-300">
                    {topic.name.charAt(0).toUpperCase()}
                </div>

                {/* Action menu — portal-based so it escapes any overflow clipping */}
                <div onClick={(e) => e.stopPropagation()}>
                    <ActionMenu items={menuItems} ariaLabel={`Actions for ${topic.name}`} />
                </div>
            </div>

            {/* Text */}
            <div className="mb-4 flex-grow relative z-10 font-serif">
                <h3 className="text-lg font-medium text-text-primary leading-tight mb-1 line-clamp-2 transition-colors duration-300">{topic.name}</h3>
                <div className="flex items-center gap-1.5">
                    <span className="font-sans uppercase tracking-widest text-[10px] text-text-secondary font-semibold">Topic</span>
                </div>
            </div>

            {/* Stats Footer */}
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <span className="text-[13px] font-serif font-medium text-text-primary">{topic.subtopicCount}</span>
                        <span className="font-sans uppercase tracking-[0.1em] text-[8px] text-text-secondary font-semibold">Subtopics</span>
                    </div>
                    <div className="w-px h-6 bg-border"></div>
                    <div className="flex flex-col">
                        <span className="text-[13px] font-serif font-medium text-text-primary">{topic.mcqCount}</span>
                        <span className="font-sans uppercase tracking-[0.1em] text-[8px] text-text-secondary font-semibold">MCQs</span>
                    </div>
                </div>

                <div className="w-8 h-8 border border-border bg-background flex items-center justify-center text-text-secondary group-hover:bg-[#EBE7DF] hover:text-text-primary transition-colors duration-300 rounded-none">
                    <Icon name="chevron-right" size="sm" />
                </div>
            </div>
        </div>
    );
});

export default TopicItem;
