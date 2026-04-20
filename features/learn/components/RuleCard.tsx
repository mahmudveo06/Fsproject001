import React, { useState } from 'react';
import { GrammarRule } from '../../../types';
import Icon from '../../../shared/components/Icon';

interface Props {
  rule: GrammarRule;
  serial: number;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Editorial grammar-rule card. Every original field is still rendered when
 * present (title, formulas aff/neg/int, pattern fallback, explanation,
 * bengaliHint/bnHint, examples with english+bengali, legacyExamples string
 * list, tips). Collapsed view shows index + title + formula preview; tapping
 * expands the full detail, matching the Live MCQ card language (accent
 * stripe, serif title, uppercase tracking-widest kickers, square corners).
 */
const RuleCard: React.FC<Props> = ({ rule, serial, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const formattedSerial = serial.toString().padStart(2, '0');

  const formulas = [
    { label: 'Aff', val: rule.formulaAffirmative || rule.pattern },
    { label: 'Neg', val: rule.formulaNegative },
    { label: 'Int', val: rule.formulaInterrogative },
  ].filter(f => f.val);

  const previewFormula = rule.formulaAffirmative || rule.pattern;
  const hintText = rule.bengaliHint || rule.bnHint;
  const hasExamples = (rule.examples?.length ?? 0) > 0 || (rule.legacyExamples?.length ?? 0) > 0;

  return (
    <div
      className="relative bg-surface border border-border transition-colors hover:border-text-secondary group"
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Editorial accent stripe — mirrors TopicItem / SetItem language */}
      <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-text-primary/70" aria-hidden="true" />

      {/* Header row — tap toggles expand */}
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

        {/* Title + preview */}
        <div className="flex-1 min-w-0">
          <div className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary/80 mb-1">
            Grammar Rule
          </div>
          <h3 className="font-serif text-[16px] leading-snug text-text-primary text-pretty">
            {rule.title}
          </h3>
          {!isExpanded && previewFormula && (
            <div className="mt-2 font-mono text-[12px] text-text-secondary bg-background border border-border px-2 py-1 inline-block max-w-full truncate">
              {previewFormula}
            </div>
          )}
        </div>

        {/* Chevron */}
        <div
          className={`text-text-secondary transition-transform duration-200 shrink-0 mt-1 ${isExpanded ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          <Icon name="chevron-down" size="sm" />
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-4 pl-5 pb-5 pt-1 space-y-5 animate-in fade-in slide-in-from-top-1">
          {/* Action menu — Edit / Delete (hairline, three-dot-style) */}
          <div className="flex justify-end relative">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setShowActions(v => !v); }}
              className="p-1.5 text-text-secondary hover:text-text-primary transition-colors border border-transparent hover:border-border"
              aria-label="Rule options"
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

          {/* Formulas */}
          {formulas.length > 0 && (
            <section>
              <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-2">
                Formulas
              </h4>
              <div className="space-y-1.5">
                {formulas.map((f, i) => (
                  <FormulaRow key={i} label={f.label} value={f.val!} />
                ))}
              </div>
            </section>
          )}

          {/* Explanation */}
          {rule.explanation && (
            <section>
              <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-2">
                Explanation
              </h4>
              <div className="font-serif text-[14px] text-text-primary leading-relaxed whitespace-pre-wrap bg-background border border-border p-3">
                {rule.explanation}
              </div>
            </section>
          )}

          {/* Hint */}
          {hintText && (
            <section className="flex gap-3 items-start bg-background border-l-2 border-text-primary pl-3 pr-3 py-2.5">
              <Icon name="info" size="sm" className="text-text-secondary shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-1">
                  Hint
                </div>
                <div className="font-serif text-[14px] text-text-primary leading-snug">
                  {hintText}
                </div>
              </div>
            </section>
          )}

          {/* Examples */}
          {hasExamples && (
            <section>
              <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-2">
                Examples
              </h4>
              <div className="space-y-2.5">
                {rule.examples?.map((ex, i) => (
                  <div key={i} className="pl-3 border-l border-border">
                    <div className="font-serif text-[14px] leading-snug text-text-primary text-pretty">
                      {ex.english}
                    </div>
                    {ex.bengali && (
                      <div className="font-serif text-[13px] leading-snug text-text-secondary mt-0.5 text-pretty">
                        {ex.bengali}
                      </div>
                    )}
                  </div>
                ))}
                {rule.legacyExamples?.map((ex, i) => (
                  <div key={`leg-${i}`} className="pl-3 border-l border-border">
                    <div className="font-serif text-[14px] leading-snug text-text-primary text-pretty">
                      {ex}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tips */}
          {rule.tips && rule.tips.length > 0 && (
            <section>
              <h4 className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-text-secondary mb-2">
                Tips
              </h4>
              <div className="space-y-2">
                {rule.tips.map((tip, i) => (
                  <div key={i} className="flex gap-2 items-start bg-background border border-border px-3 py-2">
                    <Icon name="sparkles" size="sm" className="text-text-secondary shrink-0 mt-0.5" />
                    <span className="font-serif text-[13px] text-text-primary leading-snug">{tip}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

/** Single formula row — neutral surface with tiny uppercase label column. */
const FormulaRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-stretch bg-background border border-border">
    <div className="shrink-0 flex items-center justify-center px-2.5 font-sans text-[9.5px] font-semibold uppercase tracking-[0.22em] text-text-secondary bg-surface border-r border-border">
      {label}
    </div>
    <div className="flex-1 py-2 px-2.5 font-mono text-[12.5px] text-text-primary leading-snug break-words">
      {value}
    </div>
  </div>
);

export default RuleCard;
