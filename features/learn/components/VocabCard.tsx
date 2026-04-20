import React, { useState } from 'react';
import { VocabWord } from '../../../types';
import Icon from '../../../shared/components/Icon';

interface Props {
  word: VocabWord;
  serial: number;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Editorial vocabulary card. Preserves every original field and behaviour:
 *   word.word, word.meaning, word.type, word.v1 / v2 / v3 / vIng,
 *   word.examples[].bengali / english, word.synonyms, word.pronunciation,
 *   TTS pronunciation via window.speechSynthesis (rate 0.45, en-US) with
 *   speaking-state indicator.
 *
 * Visual language mirrors TopicItem / RuleCard: accent stripe, serif title,
 * uppercase tracking-widest kickers, square surfaces, theme tokens only.
 * Flag emojis replaced with "BN" / "EN" kickers; emoji icons replaced with
 * hairline Icon components.
 */
const VocabCard: React.FC<Props> = ({ word, serial, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const formattedSerial = serial.toString().padStart(2, '0');
  const hasVerbForms = word.type === 'Verb' && (word.v1 || word.v2 || word.v3 || word.vIng);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = 'en-US';
    utterance.rate = 0.45;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      className="relative bg-surface border border-border transition-colors hover:border-text-secondary group"
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Editorial accent stripe */}
      <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-text-primary/70" aria-hidden="true" />

      {/* Collapsed header — tap to expand */}
      <button
        type="button"
        onClick={() => setIsExpanded(v => !v)}
        className={`w-full flex items-start gap-3 p-4 pl-5 text-left transition-colors active:bg-background/50 ${isExpanded ? 'bg-background/40' : ''}`}
        aria-expanded={isExpanded}
      >
        {/* Index */}
        <div className="font-serif text-[22px] leading-none text-text-secondary/70 tabular-nums pt-0.5 shrink-0">
          {formattedSerial}
        </div>

        {/* Word + meaning */}
        <div className="flex-1 min-w-0">
          {word.type && (
            <div className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.22em] text-text-secondary/80 mb-1">
              {word.type}
            </div>
          )}
          <h3 className="font-serif text-[18px] leading-tight text-text-primary break-words">
            {word.word}
          </h3>
          {word.meaning && (
            <div className="font-serif text-[14px] leading-snug text-text-secondary mt-1 text-pretty">
              {word.meaning}
            </div>
          )}
        </div>

        {/* Chevron */}
        <div
          className={`text-text-secondary transition-transform duration-200 mt-1 shrink-0 ${isExpanded ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          <Icon name="chevron-down" size="sm" />
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-4 pl-5 pb-5 pt-1 space-y-5 animate-in fade-in slide-in-from-top-1">
          {/* Top row: pronunciation + action menu */}
          <div className="flex items-center justify-between gap-3">
            {word.pronunciation ? (
              <button
                type="button"
                onClick={handleSpeak}
                className={`flex items-center gap-2 border border-border bg-background px-2.5 py-1.5 transition-colors ${isSpeaking ? 'border-text-primary' : 'hover:border-text-secondary'}`}
                aria-label="Play pronunciation"
              >
                <Icon name={isSpeaking ? 'volume-2' : 'volume-2'} size="sm" className="text-text-primary" />
                <span className="font-mono text-[12px] text-text-primary">/{word.pronunciation}/</span>
              </button>
            ) : (
              <span aria-hidden="true" />
            )}

            <div className="relative">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowActions(v => !v); }}
                className="p-1.5 text-text-secondary hover:text-text-primary transition-colors border border-transparent hover:border-border"
                aria-label="Word options"
                aria-expanded={showActions}
              >
                <Icon name="more-vertical" size="sm" />
              </button>
              {showActions && (
                <div className="absolute right-0 top-full mt-1 bg-background border border-border shadow-sm z-10 min-w-[140px]">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setShowActions(false); onEdit(); }}
                    className="w-full px-3 py-2.5 text-left text-[12px] font-sans uppercase tracking-[0.14em] text-text-primary hover:bg-surface flex items-center gap-2"
                  >
                    <Icon name="edit-3" size="sm" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setShowActions(false); onDelete(); }}
                    className="w-full px-3 py-2.5 text-left text-[12px] font-sans uppercase tracking-[0.14em] text-error hover:bg-surface flex items-center gap-2 border-t border-border"
                  >
                    <Icon name="trash-2" size="sm" /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Verb forms */}
          {hasVerbForms && (
            <section>
              <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-2">
                Verb Forms
              </h4>
              <div className="grid grid-cols-2 gap-1.5">
                {word.v1 && <VerbFormTile label="V1" value={word.v1} />}
                {word.v2 && <VerbFormTile label="V2" value={word.v2} />}
                {word.v3 && <VerbFormTile label="V3" value={word.v3} />}
                {word.vIng && <VerbFormTile label="V-ing" value={word.vIng} />}
              </div>
            </section>
          )}

          {/* Examples */}
          {word.examples && word.examples.length > 0 && (
            <section>
              <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-2">
                Examples
              </h4>
              <div className="space-y-3">
                {word.examples.map((ex, idx) => (
                  <div key={idx} className="pl-3 border-l border-border space-y-1">
                    {ex.english && (
                      <div className="flex items-start gap-2">
                        <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-text-secondary mt-[3px] shrink-0">EN</span>
                        <div className="font-serif text-[14px] leading-snug text-text-primary flex-1 text-pretty">{ex.english}</div>
                      </div>
                    )}
                    {ex.bengali && (
                      <div className="flex items-start gap-2">
                        <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-text-secondary mt-[3px] shrink-0">BN</span>
                        <div className="font-serif text-[13px] leading-snug text-text-secondary flex-1 text-pretty">{ex.bengali}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Synonyms */}
          {word.synonyms && (
            <section>
              <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-2">
                Synonyms
              </h4>
              <div className="pl-3 border-l border-border">
                <div className="font-serif italic text-[14px] leading-snug text-text-primary text-pretty">
                  {word.synonyms}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

/** Tiny verb-form tile for the expanded view. */
const VerbFormTile: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-background border border-border">
    <div className="px-2 py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-text-secondary border-b border-border bg-surface">
      {label}
    </div>
    <div className="px-2 py-1.5 font-serif text-[13px] text-text-primary leading-snug break-words">
      {value}
    </div>
  </div>
);

export default VocabCard;
