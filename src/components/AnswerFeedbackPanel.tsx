import React, { useState } from 'react';
import { Check, X, BookMarked, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import type { Question } from '../types';
import { MathText } from './MathText';

interface AnswerFeedbackPanelProps {
  question: Question;
  selectedIndex: number;
  earnedXp?: number;
  savedNote?: string;
  onSaveNote?: (note: string) => void;
  onPrevious?: () => void;
  canGoPrevious?: boolean;
  onNext?: () => void;
  nextLabel?: string;
}

export const AnswerFeedbackPanel: React.FC<AnswerFeedbackPanelProps> = ({
  question,
  selectedIndex,
  earnedXp,
  savedNote = '',
  onSaveNote,
  onPrevious,
  canGoPrevious = false,
  onNext,
  nextLabel = 'Next question',
}) => {
  const isCorrect = selectedIndex === question.answer;
  const pickedChoice = question.choices[selectedIndex];
  const [showMethod, setShowMethod] = useState<'shortcut' | 'long'>('shortcut');
  const [showNoteBox, setShowNoteBox] = useState(Boolean(savedNote));
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [savedToast, setSavedToast] = useState(false);

  const handleSaveNote = () => {
    if (!onSaveNote) return;
    onSaveNote(noteDraft.trim() || `Review: ${question.topic}`);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div
      className="feedback-panel"
      role="status"
      aria-live="polite"
      style={{
        marginTop: 6,
        padding: 16,
        borderRadius: 16,
        background: isCorrect ? 'var(--color-correct-bg)' : 'var(--color-wrong-bg)',
        border: `1.5px solid ${isCorrect ? 'var(--color-correct)' : 'var(--color-wrong)'}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            fontSize: 16,
            color: isCorrect ? 'var(--color-correct)' : 'var(--color-wrong)',
          }}
        >
          {isCorrect ? (
            <Check size={20} strokeWidth={2.8} aria-label="Correct" />
          ) : (
            <X size={20} strokeWidth={2.8} aria-label="Incorrect" />
          )}
          <span>
            {isCorrect
              ? earnedXp
                ? `Correct · +${earnedXp} XP`
                : 'Correct'
              : 'Incorrect'}
          </span>
        </div>

        {question.longMethod && question.shortcut && (
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className={`btn btn-sm ${showMethod === 'shortcut' ? 'btn-primary' : 'btn-outline'}`}
              style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
              onClick={() => setShowMethod('shortcut')}
            >
              Shortcut
            </button>
            <button
              type="button"
              className={`btn btn-sm ${showMethod === 'long' ? 'btn-primary' : 'btn-outline'}`}
              style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
              onClick={() => setShowMethod('long')}
            >
              Long Method
            </button>
          </div>
        )}
      </div>

      {/* Why your answer is wrong (wrong picks only) */}
      {!isCorrect && pickedChoice?.whyWrong && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: 'var(--color-card)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--color-wrong)', marginBottom: 4 }}>
            Why your answer is wrong
          </div>
          <div style={{ fontSize: 14 }}>
            <MathText text={pickedChoice.whyWrong} />
          </div>
        </div>
      )}

      {/* Explanation */}
      <div
        style={{
          padding: 12,
          borderRadius: 12,
          background: 'var(--color-card)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--color-primary)', marginBottom: 4 }}>
          Explanation
        </div>
        <div style={{ fontSize: 14, whiteSpace: 'pre-line' }}>
          <MathText text={question.explanation} />
        </div>
      </div>

      {/* Shortcut / Long Method */}
      {(question.shortcut || question.longMethod) && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: 'var(--color-card)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: 'var(--color-primary)',
              marginBottom: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Sparkles size={14} aria-hidden="true" />
            {question.longMethod && showMethod === 'long' ? 'Long Method' : 'Shortcut'}
          </div>
          <div style={{ fontSize: 13, whiteSpace: 'pre-line' }}>
            <MathText
              text={
                question.longMethod && showMethod === 'long'
                  ? question.longMethod
                  : question.shortcut || ''
              }
            />
          </div>
        </div>
      )}

      {/* Save to mistake notebook (wrong picks only) */}
      {!isCorrect && onSaveNote && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!showNoteBox ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => setShowNoteBox(true)}
            >
              <BookMarked size={15} aria-hidden="true" /> Save to mistake notebook
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor={`note-${question.id}`} style={{ fontSize: 12, fontWeight: 800 }}>
                Mistake Notebook Note (optional)
              </label>
              <textarea
                id={`note-${question.id}`}
                rows={2}
                className="input-field"
                style={{ minHeight: 54, fontSize: 13, background: 'var(--color-card)' }}
                placeholder="Write a personal reminder..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={handleSaveNote}
              >
                <BookMarked size={15} aria-hidden="true" />{' '}
                {savedToast ? 'Saved to Mistake Notebook!' : 'Save to mistake notebook'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Navigation buttons (no auto-advance) */}
      {(onPrevious || onNext) && (
        <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
          {onPrevious && (
            <button
              type="button"
              className="btn btn-outline"
              style={{ flex: 1 }}
              disabled={!canGoPrevious}
              onClick={onPrevious}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Previous
            </button>
          )}
          {onNext && (
            <button type="button" className="btn btn-primary" style={{ flex: 1.4 }} onClick={onNext}>
              {nextLabel} <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
