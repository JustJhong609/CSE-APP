import React, { useMemo, useState } from 'react';
import { RotateCcw, Check, X, BookMarked, CalendarClock } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getQuestionById } from '../data/questionBank';
import { todayIso } from '../lib/gamification';
import { AnswerFeedbackPanel } from '../components/AnswerFeedbackPanel';
import { AbstractDiagram } from '../components/AbstractDiagram';
import { MathText } from '../components/MathText';
import type { Question } from '../types';

export const ReviewPage: React.FC = () => {
  const { state, recordAnswer, completeRound, saveMistakeNote } = useApp();
  const today = todayIso();

  const { dueQuestions, upcomingCount } = useMemo(() => {
    const items = Object.values(state.reviewQueue);
    const due: Question[] = [];
    let upcoming = 0;
    for (const item of items) {
      if (item.nextReviewAt <= today) {
        const q = getQuestionById(item.questionId);
        if (q) due.push(q);
      } else {
        upcoming += 1;
      }
    }
    return { dueQuestions: due, upcomingCount: upcoming };
  }, [state.reviewQueue, today]);

  const [inSession, setInSession] = useState(false);
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);

  const startReview = () => {
    setSessionQuestions(dueQuestions);
    setIdx(0);
    setSelected(null);
    setCorrect(0);
    setInSession(true);
  };

  if (inSession && sessionQuestions.length > 0) {
    const q = sessionQuestions[idx];
    const handlePick = (choiceIdx: number) => {
      if (selected !== null) return;
      setSelected(choiceIdx);
      const isRight = choiceIdx === q.answer;
      if (isRight) setCorrect((c) => c + 1);
      recordAnswer({
        questionId: q.id,
        category: q.category,
        topic: q.topic,
        isCorrect: isRight,
        usedHints: false,
        consecutiveCorrect: isRight ? 1 : 0,
        isReview: true,
      });
    };

    const handleNext = () => {
      if (idx + 1 >= sessionQuestions.length) {
        const pct = Math.round((correct / sessionQuestions.length) * 100);
        completeRound({ scorePct: pct, usedAnyHints: false, isReview: true });
        setInSession(false);
        return;
      }
      setIdx((i) => i + 1);
      setSelected(null);
    };

    return (
      <div className="page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="chip">Spaced Review</span>
          <span className="muted" style={{ fontWeight: 800, fontSize: 13 }}>
            {idx + 1}/{sessionQuestions.length}
          </span>
        </div>

        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>
            {q.topic}
          </span>
          <h2 style={{ fontSize: 18, whiteSpace: 'pre-line' }}>
            <MathText text={q.question} />
          </h2>
          {q.svgDiagram && <AbstractDiagram svg={q.svgDiagram} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.choices.map((c, i) => {
              const answered = selected !== null;
              let cls = 'choice-btn';
              if (answered) {
                if (i === q.answer) cls += ' correct';
                else if (i === selected) cls += ' wrong';
              }
              return (
                <button
                  key={i}
                  type="button"
                  className={cls}
                  disabled={answered}
                  onClick={() => handlePick(i)}
                >
                  <span><MathText text={c.text} /></span>
                  {answered && i === q.answer && <Check size={20} aria-label="Correct choice" />}
                  {answered && i === selected && i !== q.answer && <X size={20} aria-label="Incorrect choice" />}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <AnswerFeedbackPanel
              key={`${q.id}-${selected}`}
              question={q}
              selectedIndex={selected}
              savedNote={state.mistakeNotes[q.id] || ''}
              onSaveNote={(note) => saveMistakeNote(q.id, note)}
              onPrevious={() => {
                if (idx > 0) {
                  setIdx((i) => i - 1);
                  setSelected(null);
                }
              }}
              canGoPrevious={idx > 0}
              onNext={handleNext}
              nextLabel={idx + 1 >= sessionQuestions.length ? 'Finish Review' : 'Next question'}
            />
          )}
        </section>
      </div>
    );
  }

  const noteEntries = Object.entries(state.mistakeNotes);

  return (
    <div className="page">
      <header>
        <h1 style={{ fontSize: 22 }}>Review & Mistake Notebook</h1>
        <p className="muted" style={{ margin: '2px 0 0', fontSize: 14 }}>
          Missed questions return after 1, 3, and 7 days.
        </p>
      </header>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarClock size={22} style={{ color: 'var(--color-primary)' }} />
            <div>
              <h2 style={{ fontSize: 16 }}>Due Today: {dueQuestions.length}</h2>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                {upcomingCount} scheduled for upcoming days
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={dueQuestions.length === 0}
          onClick={startReview}
        >
          <RotateCcw size={18} />
          {dueQuestions.length > 0 ? `Start Review (${dueQuestions.length})` : 'All Caught Up Today!'}
        </button>
      </section>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookMarked size={18} style={{ color: 'var(--color-primary)' }} />
          Mistake Notebook ({noteEntries.length})
        </h2>

        {noteEntries.length === 0 ? (
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            When you miss a question in Practice, add a personal reminder and it will appear here.
          </p>
        ) : (
          noteEntries.map(([qId, note]) => {
            const q = getQuestionById(qId);
            return (
              <div
                key={qId}
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--color-bg)',
                  border: '1.5px solid var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13 }}>
                  {q ? q.question : `Question ${qId}`}
                </div>
                <textarea
                  rows={2}
                  className="input-field"
                  style={{ minHeight: 52, fontSize: 13 }}
                  value={note}
                  onChange={(e) => saveMistakeNote(qId, e.target.value)}
                />
              </div>
            );
          })
        )}
      </section>
    </div>
  );
};
