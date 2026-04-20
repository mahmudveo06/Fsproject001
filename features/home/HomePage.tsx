
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../shared/components/Icon';
import GlobalSearchModal from '../../shared/components/GlobalSearchModal';
import { useToast } from '../../shared/context/ToastContext';
import { lessonService } from '../../core/storage/services';
import { Lesson } from '../../types';
import MotivationalQuote from './components/MotivationalQuote';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  
  // UI State
  const [showSearch, setShowSearch] = useState(false);
  const [greeting, setGreeting] = useState('');

  // Masthead sticky-shrink state — driven by window scrollY, rAF-throttled for phone smoothness.
  const [isShrunken, setIsShrunken] = useState(false);

  // Data State
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setGreeting("Good Morning");
    else if (hour >= 12 && hour < 17) setGreeting("Good Afternoon");
    else if (hour >= 17 && hour < 21) setGreeting("Good Evening");
    else setGreeting("Good Night");

    fetchData();
  }, []);

  // Track scroll with requestAnimationFrame to avoid jank on low-end devices.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const shouldShrink = window.scrollY > 24;
        setIsShrunken(prev => (prev === shouldShrink ? prev : shouldShrink));
        raf = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Newspaper-masthead metadata (Vol/Issue/Day + formatted date). Stable per session.
  const masthead = useMemo(() => {
    const now = new Date();
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const issueRoman = ROMAN[now.getMonth()];
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.ceil((now.getTime() - startOfYear.getTime()) / 86400000);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const formattedDate = `${days[now.getDay()]} \u00B7 ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    return { issueRoman, dayOfYear, formattedDate };
  }, []);

  const fetchData = async () => {
    try {
      const lessons = await lessonService.getLessons();
      setAllLessons(lessons);
    } catch (e) {
      console.error("Home load failed", e);
    }
  };

  const handleQuickPractice = () => {
      if (allLessons.length === 0) {
          toast.info("Add some lessons first!");
          return;
      }
      const randomLesson = allLessons[Math.floor(Math.random() * allLessons.length)];
      navigate(`/learn/lesson/${randomLesson.id}?tab=practice`);
  };

  return (
    <div className="min-h-screen bg-background font-serif text-text-primary pb-20 flex flex-col">
      {/* 1. Newspaper Masthead — sticky, shrinks on scroll. Double-hairline rules frame the
             title block like a broadsheet. Expanded state shows volume / issue / day kicker,
             italic serif date, and uppercase greeting; on scroll, all ornaments collapse and
             only the title + greeting remain in a compact bar. */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-[6px]">
        {/* Top editorial rule — CSS double-border gives two parallel hairlines in one element. */}
        <div className="border-t-[3px] border-double border-border/60" aria-hidden="true" />

        <div
            className={`px-6 flex flex-col items-center transition-[padding] duration-300 ease-out ${
                isShrunken ? 'py-2' : 'py-5'
            }`}
        >
            {/* Volume / Issue / Day kicker — expanded only */}
            <div
                aria-hidden={isShrunken}
                className={`overflow-hidden transition-all duration-300 ease-out ${
                    isShrunken ? 'max-h-0 opacity-0 mb-0' : 'max-h-5 opacity-100 mb-2'
                }`}
            >
                <span className="font-mono text-[9.5px] uppercase tracking-[0.3em] text-text-secondary/70 whitespace-nowrap">
                    Vol. I &nbsp;&middot;&nbsp; Issue No. {masthead.issueRoman} &nbsp;&middot;&nbsp; Day {masthead.dayOfYear}
                </span>
            </div>

            {/* Masthead title — smoothly scales between sizes */}
            <h1
                className={`font-serif leading-none text-text-primary transition-[font-size,letter-spacing] duration-300 ease-out ${
                    isShrunken ? 'text-[22px] tracking-tight' : 'text-[44px] tracking-[-0.01em]'
                }`}
            >
                Edunex
            </h1>

            {/* Italic serif date — expanded only */}
            <div
                aria-hidden={isShrunken}
                className={`overflow-hidden transition-all duration-300 ease-out ${
                    isShrunken ? 'max-h-0 opacity-0 mt-0' : 'max-h-6 opacity-100 mt-2'
                }`}
            >
                <span className="font-serif italic text-[13px] text-text-secondary tracking-wide whitespace-nowrap">
                    {masthead.formattedDate}
                </span>
            </div>

            {/* Greeting — always visible, tightens when shrunken */}
            <div
                className={`font-sans font-medium uppercase text-text-secondary transition-all duration-300 ease-out ${
                    isShrunken
                        ? 'text-[9px] tracking-[0.24em] mt-0.5'
                        : 'text-[10.5px] tracking-[0.32em] mt-2'
                }`}
            >
                {greeting}
            </div>
        </div>

        {/* Bottom editorial rule */}
        <div className="border-b-[3px] border-double border-border/60" aria-hidden="true" />
      </header>

      <main className="max-w-[640px] mx-auto px-6 py-6 flex flex-col gap-6 flex-1 w-full justify-center">
        
        {/* 2. Motivational Quote Section (Dynamic Integration) */}
        <div className="w-full">
           <MotivationalQuote />
        </div>

        {/* 3. Action Grid (2x2) */}
        <div className="grid grid-cols-2 gap-6 mx-auto w-full max-w-md">
            {/* Quick Practice */}
            <div 
                onClick={handleQuickPractice}
                className="bg-surface border border-border p-4 flex flex-col items-center justify-center h-28 gap-3 hover:bg-[#EBE7DF] transition-colors cursor-pointer"
            >
                <div className="text-primary">
                    <Icon name="clock" size="lg" strokeWidth={1.5} />
                </div>
                <h3 className="font-sans text-xs font-semibold tracking-wide text-text-primary text-center uppercase">Quick Practice</h3>
            </div>

            {/* Exam Center */}
            <div 
                onClick={() => navigate('/live-mcq/exam-center')}
                className="bg-surface border border-border p-4 flex flex-col items-center justify-center h-28 gap-3 hover:bg-[#EBE7DF] transition-colors cursor-pointer"
            >
                <div className="text-primary">
                    <Icon name="award" size="lg" strokeWidth={1.5} />
                </div>
                <h3 className="font-sans text-xs font-semibold tracking-wide text-text-primary text-center uppercase">Exam Center</h3>
            </div>

            {/* Flashcards */}
            <div 
                onClick={() => navigate('/flashcards')}
                className="bg-surface border border-border p-4 flex flex-col items-center justify-center h-28 gap-3 hover:bg-[#EBE7DF] transition-colors cursor-pointer"
            >
                <div className="text-primary">
                    <Icon name="layers" size="lg" strokeWidth={1.5} />
                </div>
                <h3 className="font-sans text-xs font-semibold tracking-wide text-text-primary text-center uppercase">Flash Cards</h3>
            </div>

            {/* Synonym Finder */}
            <div 
                onClick={() => navigate('/flashcards/universe')}
                className="bg-surface border border-border p-4 flex flex-col items-center justify-center h-28 gap-3 hover:bg-[#EBE7DF] transition-colors cursor-pointer"
            >
                <div className="text-primary">
                    <Icon name="refresh-cw" size="lg" strokeWidth={1.5} />
                </div>
                <h3 className="font-sans text-xs font-semibold tracking-wide text-text-primary text-center uppercase">Synonyms</h3>
            </div>
        </div>

      </main>
      
      <GlobalSearchModal isOpen={showSearch} onClose={() => setShowSearch(false)} />
    </div>
  );
};

export default HomePage;
