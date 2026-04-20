
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examTemplateService, attemptService, mcqSetService, mcqStatsService } from '../../../core/storage/services';
import { ExamTemplate, Attempt } from '../../../types';
import { useToast } from '../../../shared/context/ToastContext';
import Icon, { IconName } from '../../../shared/components/Icon';

// Smart Practice tile metadata — keeps the JSX lean and makes the 2×2 grid fully data-driven.
// Accent stripes use the existing theme palette so nothing fights the newspaper aesthetic.
type SmartTile = {
    index: string;
    kicker: string;
    title: string;
    description: string;
    icon: IconName;
    accent: string;
    onClick: () => void;
};

const ExamCenterPage: React.FC = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const [templates, setTemplates] = useState<ExamTemplate[]>([]);
    const [recentAttempts, setRecentAttempts] = useState<Attempt[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const allTemplates = await examTemplateService.getAll();
        const allAttempts = await attemptService.getAll();

        setTemplates(allTemplates.sort((a, b) => b.usedCount - a.usedCount));
        setRecentAttempts(
            allAttempts
                .filter(a => a.mode === 'custom-exam')
                .sort((a, b) => b.completedAt - a.completedAt)
                .slice(0, 3)
        );
        setLoading(false);
    };

    const startFromTemplate = (template: ExamTemplate) => {
        navigate('/live-mcq/exam-center/active', { state: { template } });
    };

    const handleRandomMix = async () => {
        toast.info("Preparing Random Mix...");
        const allSets = await mcqSetService.getAll();
        const allMCQs = allSets.flatMap(s => s.mcqs);

        if (allMCQs.length < 5) return toast.error("Need at least 5 MCQs to start");

        const shuffled = allMCQs.sort(() => Math.random() - 0.5).slice(0, 30);

        navigate('/live-mcq/practice', {
            state: {
                customMCQs: shuffled,
                sourceName: "Random Mix Exam"
            }
        });
    };

    const handleWeakAreas = async () => {
        toast.info("Analyzing Weak Areas...");
        const stats = await mcqStatsService.getAll();
        const weakStats = stats.filter(s => s.accuracy < 60);

        if (weakStats.length === 0) return toast.success("No weak areas found! Great job!");

        const weakMcqIds = weakStats.map(s => s.mcqId);

        navigate('/live-mcq/practice', {
            state: {
                mcqIds: weakMcqIds,
                sourceName: "Weak Areas Review"
            }
        });
    };

    const handleSpacedRepetition = async () => {
        const stats = await mcqStatsService.getAll();
        const dueStats = stats.filter(s => s.accuracy < 80);

        if (dueStats.length === 0) return toast.success("No reviews due!");

        const dueIds = dueStats.map(s => s.mcqId).slice(0, 20);

        navigate('/live-mcq/practice', {
            state: {
                mcqIds: dueIds,
                sourceName: "Mistakes Review"
            }
        });
    };

    const handleUnattempted = async () => {
        toast.info("Finding fresh questions...");
        const [allSets, allStats] = await Promise.all([
            mcqSetService.getAll(),
            mcqStatsService.getAll()
        ]);

        const attemptedIds = new Set(allStats.map(s => s.mcqId));
        const allMcqs = allSets.flatMap(s => s.mcqs);
        const unattempted = allMcqs.filter(m => !attemptedIds.has(m.id));

        if (unattempted.length === 0) return toast.success("You've attempted everything!");

        const subset = unattempted.slice(0, 30);

        navigate('/live-mcq/practice', {
            state: {
                customMCQs: subset,
                sourceName: "Unattempted Questions"
            }
        });
    };

    const getTimeAgo = (timestamp: number) => {
        const diff = Date.now() - timestamp;
        const hours = Math.floor(diff / 3600000);
        if (hours < 24) return `${hours}h ago`;
        return new Date(timestamp).toLocaleDateString();
    };

    // Deterministic accent colors that sit comfortably inside the cream/charcoal palette.
    const smartTiles: SmartTile[] = [
        { index: '01', kicker: 'Pool', title: 'Random Mix', description: '30 questions drawn at random', icon: 'shuffle', accent: '#8A4F3A', onClick: handleRandomMix },
        { index: '02', kicker: 'Focus', title: 'Weak Topics', description: 'Target areas below 60%', icon: 'bar-chart-3', accent: '#6B5A4A', onClick: handleWeakAreas },
        { index: '03', kicker: 'Review', title: 'Mistakes', description: 'Revisit what slipped by', icon: 'alert-triangle', accent: '#4F6B5A', onClick: handleSpacedRepetition },
        { index: '04', kicker: 'Fresh', title: 'Unattempted', description: 'Questions you have not tried', icon: 'sparkles', accent: '#5A6B8A', onClick: handleUnattempted },
    ];

    // Small editorial divider used under section kickers.
    const SectionHead: React.FC<{ kicker: string; count?: number }> = ({ kicker, count }) => (
        <div className="flex items-end justify-between mt-10 mb-4">
            <h3 className="font-sans text-[11px] font-semibold text-text-secondary uppercase tracking-[0.24em]">
                {kicker}
            </h3>
            <div className="flex-1 mx-3 border-t border-dotted border-border/70" aria-hidden="true" />
            {typeof count === 'number' && (
                <span className="font-mono text-[10px] text-text-secondary/70 tracking-widest">
                    {String(count).padStart(2, '0')}
                </span>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-background pb-20 pt-[60px]">
            {/* 1. Editorial Header — double-rule frame keeps the masthead feel used on Home. */}
            <header className="fixed top-0 left-0 right-0 bg-background/95 backdrop-blur-md z-50 transition-all">
                <div className="border-t-[3px] border-double border-border/60" aria-hidden="true" />
                <div className="h-[56px] px-5 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 -ml-2 text-text-secondary hover:text-text-primary transition-colors active:scale-95"
                        aria-label="Back"
                    >
                        <Icon name="arrow-left" size="md" />
                    </button>
                    <h1 className="font-sans text-[11px] uppercase tracking-[0.28em] font-semibold text-text-primary absolute left-1/2 -translate-x-1/2">
                        Exam Center
                    </h1>
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 -mr-2 text-text-secondary hover:text-text-primary transition-colors active:scale-95"
                        aria-label="Home"
                    >
                        <Icon name="home" size="md" />
                    </button>
                </div>
                <div className="border-b border-border/60" aria-hidden="true" />
            </header>

            <div className="max-w-3xl mx-auto px-5 mt-6">

                {/* 2. Hero Card — inverse charcoal slab with an editorial corner index. */}
                <section
                    className="relative overflow-hidden p-6 border border-border bg-text-primary"
                    aria-labelledby="hero-title"
                >
                    {/* Corner index adds a magazine "feature" feel without competing with the headline. */}
                    <span
                        aria-hidden="true"
                        className="absolute top-3 right-4 font-mono text-[10px] tracking-[0.3em] uppercase text-surface/40"
                    >
                        No. 01
                    </span>

                    <div className="font-sans text-[10px] uppercase tracking-[0.28em] text-surface/50 font-semibold">
                        Custom Build
                    </div>
                    <h2 id="hero-title" className="text-[26px] font-medium text-surface font-serif leading-tight mt-2 text-pretty">
                        Create a tailored exam
                    </h2>
                    <p className="text-[13px] text-surface/60 mt-2 font-serif italic leading-relaxed">
                        Pick topics and sets, tune the timing, and keep a template for next time.
                    </p>
                    <button
                        onClick={() => navigate('/live-mcq/exam-center/create')}
                        className="mt-6 w-full py-[14px] bg-background border border-border text-text-primary font-sans font-semibold text-[11px] uppercase tracking-[0.24em] transition-all hover:bg-surface active:scale-[0.99] flex items-center justify-center gap-2"
                    >
                        <Icon name="plus" size="sm" />
                        <span>New Exam</span>
                    </button>
                </section>

                {/* 3. Smart Practice — editorial 2×2 tiles with numbered corners and accent stripes. */}
                <SectionHead kicker="Smart Practice" count={smartTiles.length} />
                <div className="grid grid-cols-2 gap-3">
                    {smartTiles.map(tile => (
                        <button
                            key={tile.index}
                            onClick={tile.onClick}
                            className="relative overflow-hidden bg-surface p-4 border border-border flex flex-col items-start justify-between gap-4 active:scale-[0.98] transition-all hover:border-text-primary min-h-[132px] text-left"
                        >
                            {/* Vertical accent stripe — anchors the tile to the palette. */}
                            <span
                                aria-hidden="true"
                                className="absolute left-0 top-0 bottom-0 w-[3px]"
                                style={{ backgroundColor: tile.accent }}
                            />
                            <div className="flex items-start justify-between w-full">
                                <div className="text-text-primary">
                                    <Icon name={tile.icon} size="md" strokeWidth={1.5} />
                                </div>
                                <span
                                    aria-hidden="true"
                                    className="font-mono text-[9.5px] uppercase tracking-[0.3em] text-text-secondary/60"
                                >
                                    {tile.index}
                                </span>
                            </div>
                            <div>
                                <div className="font-sans text-[9px] uppercase tracking-[0.3em] text-text-secondary font-semibold">
                                    {tile.kicker}
                                </div>
                                <div className="font-serif text-[17px] font-medium text-text-primary mt-1 leading-tight">
                                    {tile.title}
                                </div>
                                <div className="font-serif italic text-[11px] text-text-secondary/80 mt-1.5 leading-snug">
                                    {tile.description}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                {/* 4. Saved Templates */}
                <SectionHead kicker="Saved Templates" count={templates.length} />
                {loading ? (
                    <div className="h-[84px] bg-surface border border-border animate-pulse" aria-hidden="true" />
                ) : templates.length === 0 ? (
                    <div className="text-center py-8 bg-surface border border-dashed border-border">
                        <div className="font-serif italic text-[13px] text-text-secondary">
                            No templates saved yet
                        </div>
                        <div className="font-sans text-[10px] uppercase tracking-[0.24em] text-text-secondary/60 font-semibold mt-1">
                            Save one from the review step
                        </div>
                    </div>
                ) : (
                    <div className="divide-y divide-border border border-border bg-surface">
                        {templates.map((temp, i) => (
                            <div
                                key={temp.id}
                                className="p-4 flex items-center gap-4 transition-colors hover:bg-background group"
                            >
                                <span
                                    aria-hidden="true"
                                    className="font-mono text-[11px] tracking-[0.24em] text-text-secondary/60 w-7 shrink-0"
                                >
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <div className="font-serif text-[16px] font-medium text-text-primary truncate">
                                        {temp.name}
                                    </div>
                                    <div className="font-sans text-[10px] uppercase tracking-[0.24em] text-text-secondary font-semibold mt-1 flex items-center gap-2 flex-wrap">
                                        <span>{temp.settings.totalQuestions} MCQs</span>
                                        <span aria-hidden="true" className="text-border">&middot;</span>
                                        <span>{temp.settings.timeLimit}m</span>
                                        {temp.usedCount > 0 && (
                                            <>
                                                <span aria-hidden="true" className="text-border">&middot;</span>
                                                <span>Used {temp.usedCount}x</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => startFromTemplate(temp)}
                                    className="shrink-0 bg-background text-text-primary font-sans text-[10px] font-semibold tracking-[0.24em] uppercase border border-border group-hover:border-text-primary px-4 py-2 transition-colors hover:bg-[#EBE7DF] active:scale-95"
                                >
                                    Start
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* 5. Recent History */}
                <SectionHead kicker="Recent History" count={recentAttempts.length} />
                {loading ? (
                    <div className="space-y-3">
                        {[0, 1, 2].map(i => (
                            <div key={i} className="h-[68px] bg-surface border border-border animate-pulse" aria-hidden="true" />
                        ))}
                    </div>
                ) : recentAttempts.length === 0 ? (
                    <div className="text-center py-8 bg-surface border border-dashed border-border mb-10">
                        <div className="font-serif italic text-[13px] text-text-secondary">
                            No recent exam history
                        </div>
                        <div className="font-sans text-[10px] uppercase tracking-[0.24em] text-text-secondary/60 font-semibold mt-1">
                            Your attempts will appear here
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3 mb-10">
                        {recentAttempts.map(attempt => {
                            // Tier tokenisation avoids hardcoded hex colours in the JSX.
                            const tier =
                                attempt.percentage >= 80 ? 'pass' :
                                attempt.percentage >= 50 ? 'mid' : 'fail';
                            const tierClass =
                                tier === 'pass' ? 'text-[#4F6B5A]' :
                                tier === 'mid'  ? 'text-[#8A4F3A]' :
                                                   'text-primary';
                            return (
                                <button
                                    key={attempt.id}
                                    onClick={() => navigate(`/live-mcq/exam-center/result/${attempt.id}`)}
                                    className="w-full text-left bg-surface border border-border overflow-hidden active:scale-[0.99] transition-transform cursor-pointer group hover:border-text-primary"
                                >
                                    <div className="p-4 flex justify-between items-center relative">
                                        {/* Score-filled progress track sits behind the text. */}
                                        <div
                                            className="absolute left-0 top-0 bottom-0 bg-[#EBE7DF] z-0 opacity-50"
                                            style={{ width: `${attempt.percentage}%` }}
                                            aria-hidden="true"
                                        />
                                        <div className="relative z-10">
                                            <div className="font-serif text-[15px] font-medium text-text-primary">
                                                Custom Exam
                                            </div>
                                            <div className="font-sans text-[10px] uppercase tracking-[0.24em] text-text-secondary font-semibold mt-1">
                                                {getTimeAgo(attempt.completedAt)}
                                            </div>
                                        </div>
                                        <div className={`relative z-10 font-serif text-[22px] font-medium tabular-nums ${tierClass}`}>
                                            {attempt.percentage}
                                            <span className="font-sans text-[10px] tracking-widest ml-0.5">%</span>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}

            </div>
        </div>
    );
};

export default ExamCenterPage;
