import React, { memo, useMemo } from 'react';
import { Subtopic } from '../../../types';
import Icon from '../../../shared/components/Icon';
import ActionMenu, { ActionMenuItem } from './ActionMenu';

interface SubtopicItemProps {
    subtopic: Subtopic & { setLen: number };
    onNavigate: (id: string) => void;
    onRename: (subtopic: Subtopic) => void;
    onDelete: (subtopic: Subtopic) => void;
}

const SubtopicItem: React.FC<SubtopicItemProps> = memo(({
    subtopic,
    onNavigate,
    onRename,
    onDelete,
}) => {
    const menuItems: ActionMenuItem[] = useMemo(() => [
        { label: 'Rename', icon: 'edit-3', onClick: () => onRename(subtopic) },
        { label: 'Delete', icon: 'trash-2', onClick: () => onDelete(subtopic), variant: 'danger', divider: true },
    ], [subtopic, onRename, onDelete]);

    return (
        <div
            onClick={() => onNavigate(subtopic.id)}
            className="bg-surface border border-border rounded-none p-4 shadow-none hover:bg-[#EBE7DF] transition-colors cursor-pointer group flex items-center justify-between"
        >
            <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-10 h-10 border border-border bg-background text-text-primary flex items-center justify-center font-serif text-lg font-medium transition-colors flex-shrink-0">
                    {subtopic.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                    <h4 className="text-[16px] font-serif font-medium text-text-primary group-hover:text-primary transition-colors leading-tight truncate">
                        {subtopic.name}
                    </h4>
                    <p className="text-[10px] font-sans font-semibold tracking-widest uppercase text-text-secondary mt-1">
                        {subtopic.setLen} Sets
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                <div onClick={(e) => e.stopPropagation()}>
                    <ActionMenu items={menuItems} ariaLabel={`Actions for ${subtopic.name}`} />
                </div>
                <div className="text-text-secondary group-hover:text-primary transition-colors">
                    <Icon name="chevron-right" size="sm" />
                </div>
            </div>
        </div>
    );
});

export default SubtopicItem;
