import React, { memo, useMemo } from 'react';
import { MCQSet } from '../../../types';
import Icon from '../../../shared/components/Icon';
import ActionMenu, { ActionMenuItem } from './ActionMenu';

interface SetItemProps {
    set: MCQSet;
    onNavigate: (id: string) => void;
    onPractice: (id: string) => void;
    onExam: (id: string) => void;
    onExport: (id: string) => void;
    onRename: (set: MCQSet) => void;
    onArchive: (set: MCQSet) => void;
    onDelete: (set: MCQSet) => void;
}

const SetItem: React.FC<SetItemProps> = memo(({
    set,
    onNavigate,
    onPractice,
    onExam,
    onExport,
    onRename,
    onArchive,
    onDelete,
}) => {
    const hasMcqs = set.mcqs.length > 0;

    const menuItems: ActionMenuItem[] = useMemo(() => [
        { label: 'Practice', icon: 'play', onClick: () => onPractice(set.id), disabled: !hasMcqs },
        { label: 'Exam', icon: 'clock', onClick: () => onExam(set.id), disabled: !hasMcqs },
        { label: 'Export PDF', icon: 'share', onClick: () => onExport(set.id), divider: true },
        { label: 'Rename', icon: 'edit-3', onClick: () => onRename(set) },
        { label: set.isArchived ? 'Unarchive' : 'Archive', icon: 'folder', onClick: () => onArchive(set) },
        { label: 'Delete', icon: 'trash-2', onClick: () => onDelete(set), variant: 'danger', divider: true },
    ], [set, hasMcqs, onPractice, onExam, onExport, onRename, onArchive, onDelete]);

    return (
        <div
            onClick={() => onNavigate(set.id)}
            className="relative group bg-background border border-border p-4 hover:border-text-primary active:bg-surface transition-all duration-300 cursor-pointer"
        >
            <div className="flex items-center justify-between gap-3">
                {/* Left Content */}
                <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className={`w-12 h-12 flex items-center justify-center border flex-shrink-0 ${set.isArchived ? 'bg-surface text-text-secondary border-border' : 'bg-background text-text-primary border-border group-hover:bg-surface transition-colors duration-300'}`}>
                        <Icon name={set.isArchived ? 'folder' : 'file-text'} size="md" />
                    </div>
                    <div className="min-w-0">
                        <h3 className={`text-[17px] font-serif font-medium mb-1 truncate ${set.isArchived ? 'text-text-secondary' : 'text-text-primary'}`}>
                            {set.name}
                            {set.isArchived && <span className="ml-3 font-sans text-[10px] bg-surface border border-border px-1.5 py-0.5 text-text-secondary font-semibold uppercase tracking-widest align-middle">ARCHIVED</span>}
                        </h3>
                        <div className="flex items-center gap-2 font-sans text-[10px] text-text-secondary font-semibold uppercase tracking-widest mt-2">
                            <div className="flex items-center gap-1.5">
                                <Icon name="list" size="sm" />
                                <span>{set.mcqs.length} MCQs</span>
                            </div>
                            <div className="w-1 h-1 rounded-none bg-border"></div>
                            <span>{new Date(set.updatedAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                    <div onClick={(e) => e.stopPropagation()}>
                        <ActionMenu items={menuItems} ariaLabel={`Actions for ${set.name}`} />
                    </div>
                    <div className="text-text-secondary group-hover:text-primary transition-colors">
                        <Icon name="chevron-right" size="sm" />
                    </div>
                </div>
            </div>
        </div>
    );
});

export default SetItem;
