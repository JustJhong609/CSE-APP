import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, Flag, Check, X, Swords, ClipboardCheck, LayoutGrid } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { getMixedMockQuestions, getQuestionsForCategory, getRealismMockQuestions, REALISM_MOCK_QUESTIONS } from '../data/questionBank';
import { useApp } from '../store/AppContext';
import { DataChart } from '../components/DataChart';
import { AbstractDiagram } from '../components/AbstractDiagram';
import { AnswerFeedbackPanel } from '../components/AnswerFeedbackPanel';
import { MathText } from '../components/MathText';
import { ConfirmModal } from '../components/ConfirmModal';
import { CategoryAssessmentCard } from '../components/CategoryAssessmentCard';
import {
  clearActiveTestSnapshot,
  loadActiveTestSnapshot,
  saveActiveTestSnapshot,
  type ActiveTestSnapshot,
} from '../db/database';
import type { CategoryId, Question } from '../types';

export const TestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { state, recordTestResult, saveMistakeNote } = useApp();

  const [active, setActive] = useState(false);
  const [mode, setMode] = useState<'topic' | 'mock' | 'boss'>('mock');
  const [label, setLabel] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [showNavGrid, setShowNavGrid] = useState(false);
  const [pendingStart, setPendingStart] = useState<{
    mode: 'topic' | 'mock' | 'boss';
    label: string;
    count: number;
    durationSec: number;
    category?: CategoryId;
    isRealism?: boolean;
  } | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<ActiveTestSnapshot | null>(null);

  // Check Dexie for an interrupted test on mount
  useEffect(() => {
    let mounted = true;
    loadActiveTestSnapshot().then((snap) => {
      if (mounted && snap && snap.questions.length > 0 && snap.secondsLeft > 0) {
        setSavedSnapshot(snap);
      }
    });
    return () => {
      mounted = false;
    };
  }, [active]);

  // Auto-save active test snapshot to Dexie
  useEffect(() => {
    if (!active || submitted || questions.length === 0) return;
    void saveActiveTestSnapshot({
      mode,
      label,
      questions,
      answers,
      flagged,
      index,
      secondsLeft,
      totalSeconds,
    });
  }, [active, submitted, mode, label, questions, answers, flagged, index, secondsLeft, totalSeconds]);

  const startTest = (
    nextMode: 'topic' | 'mock' | 'boss',
    nextLabel: string,
    qs: Question[],
    durationSec: number
  ) => {
    setMode(nextMode);
    setLabel(nextLabel);
    setQuestions(qs);
    setAnswers({});
    setFlagged({});
    setIndex(0);
    setSecondsLeft(durationSec);
    setTotalSeconds(durationSec);
    setSubmitted(false);
    setActive(true);
  };

  // Support launching Boss Round directly from Home Topic Map
  useEffect(() => {
    const paramMode = searchParams.get('mode');
    const paramCat = searchParams.get('category') as CategoryId | null;
    if (paramMode === 'boss' && paramCat && !active && !submitted) {
      const cat = CATEGORIES.find((c) => c.id === paramCat);
      if (cat) {
        const qs = getQuestionsForCategory(paramCat, 10, Date.now());
        startTest('boss', `${cat.shortName} Boss Round`, qs, 600);
      }
    }
  }, [searchParams, active, submitted]);

  useEffect(() => {
    if (!active || submitted) return;
    if (secondsLeft <= 0) {
      handleSubmit();
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [active, submitted, secondsLeft]);

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    void clearActiveTestSnapshot();
    setSavedSnapshot(null);
    let score = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) score += 1;
    });
    const elapsed = Math.max(1, totalSeconds - secondsLeft);
    const pct = Math.round((score / Math.max(1, questions.length)) * 100);
    recordTestResult({
      mode,
      label,
      score,
      total: questions.length,
      pct,
      avgSecondsPerQuestion: Math.round(elapsed / Math.max(1, questions.length)),
    });
  };

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${m}:${String(s).padStart(2, '0')}`;
  };

  if (active && submitted) {
    let score = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) score += 1;
    });
    const pct = Math.round((score / Math.max(1, questions.length)) * 100);
    const elapsed = Math.max(1, totalSeconds - secondsLeft);
    const avgSec = Math.round(elapsed / Math.max(1, questions.length));

    return (
      <div className="page">
        <section className="card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className={`chip ${pct >= 80 ? 'chip-correct' : 'chip-wrong'}`} style={{ alignSelf: 'center' }}>
            {pct >= 80 ? 'Passed 80% Target!' : 'Below 80% Target'}
          </span>
          <h1 style={{ fontSize: 30 }}>{pct}%</h1>
          <p className="muted" style={{ margin: 0 }}>
            {label} · {score}/{questions.length} correct · ~{avgSec}s / question
          </p>
          <button type="button" className="btn btn-primary btn-block" onClick={() => setActive(false)}>
            Back to Test Menu
          </button>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 17 }}>Explanations</h2>
          {questions.map((q, i) => {
            const picked = answers[i];
            const isRight = picked === q.answer;
            return (
              <div key={q.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>
                    Q{i + 1} · {q.topic}
                  </span>
                  <span className={`chip ${isRight ? 'chip-correct' : 'chip-wrong'}`}>
                    {isRight ? <Check size={14} /> : <X size={14} />} {isRight ? 'Correct' : 'Wrong'}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  <MathText text={q.question} />
                </div>
                <div style={{ fontSize: 13, color: 'var(--color-correct)', fontWeight: 700 }}>
                  Correct Answer: <MathText text={q.choices[q.answer].text} />
                </div>
                {picked !== undefined ? (
                  <AnswerFeedbackPanel
                    question={q}
                    selectedIndex={picked}
                    savedNote={state.mistakeNotes[q.id] || ''}
                    onSaveNote={(note) => saveMistakeNote(q.id, note)}
                  />
                ) : (
                  <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                    Unanswered — <MathText text={q.explanation} />
                  </p>
                )}
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  if (active && questions[index]) {
    const q = questions[index];
    return (
      <div className="page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ minHeight: 36, padding: '4px 10px' }}
            onClick={() => setShowExitConfirm(true)}
          >
            Exit
          </button>
          <span className="chip">{label}</span>
          <span className="chip chip-gold">
            <Clock size={14} /> {formatTime(secondsLeft)}
          </span>
        </div>

        <div className="xp-track">
          <div className="xp-fill" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>

        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>
                Question {index + 1} of {questions.length}
              </span>
              {q.examStyle && (
                <span className="chip chip-gold" style={{ fontSize: 10, padding: '1px 6px' }}>
                  Exam Style
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ minHeight: 36, padding: '4px 10px' }}
                onClick={() => setShowNavGrid((v) => !v)}
              >
                <LayoutGrid size={14} /> Grid
              </button>
              <button
                type="button"
                className={`btn btn-sm ${flagged[index] ? 'btn-primary' : 'btn-outline'}`}
                style={{ minHeight: 36, padding: '4px 10px' }}
                onClick={() => setFlagged((f) => ({ ...f, [index]: !f[index] }))}
              >
                <Flag size={14} /> {flagged[index] ? 'Flagged' : 'Flag'}
              </button>
            </div>
          </div>

          {showNavGrid && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(38px, 1fr))',
                gap: 6,
                maxHeight: 160,
                overflowY: 'auto',
                padding: 10,
                borderRadius: 12,
                background: 'var(--color-bg)',
                border: '1.5px solid var(--color-border)',
              }}
            >
              {questions.map((_, i) => {
                const isAns = answers[i] !== undefined;
                const isFlg = Boolean(flagged[i]);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setIndex(i);
                      setShowNavGrid(false);
                    }}
                    style={{
                      height: 34,
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 800,
                      border: i === index ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                      background: isFlg
                        ? 'var(--color-gold-bg)'
                        : isAns
                        ? 'var(--color-primary-soft)'
                        : 'var(--color-card)',
                      color: isFlg ? 'var(--color-gold)' : 'var(--color-text)',
                    }}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          )}

          <h2 style={{ fontSize: 18, whiteSpace: 'pre-line' }}>
            <MathText text={q.question} />
          </h2>
          {q.chartData && <DataChart data={q.chartData} />}
          {q.svgDiagram && <AbstractDiagram svg={q.svgDiagram} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`choice-btn${answers[index] === i ? ' selected' : ''}`}
                onClick={() => setAnswers((a) => ({ ...a, [index]: i }))}
              >
                <span>{c.text}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ flex: 1 }}
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              Previous
            </button>
            {index + 1 < questions.length ? (
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setIndex((i) => i + 1)}
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setShowSubmitConfirm(true)}
              >
                Submit Test
              </button>
            )}
          </div>
        </section>

        {showExitConfirm && (
          <ConfirmModal
            title="Exit Test?"
            description="Your current test timer and answers will be discarded if you leave now."
            confirmLabel="Exit Test"
            cancelLabel="Keep Going"
            variant="danger"
            onConfirm={() => {
              setShowExitConfirm(false);
              void clearActiveTestSnapshot();
              setSavedSnapshot(null);
              setActive(false);
            }}
            onCancel={() => setShowExitConfirm(false)}
          />
        )}

        {showSubmitConfirm && (
          <ConfirmModal
            title="Submit Test?"
            description={`You have answered ${Object.keys(answers).length} of ${questions.length} questions${
              Object.values(flagged).filter(Boolean).length > 0
                ? ` (${Object.values(flagged).filter(Boolean).length} flagged)`
                : ''
            }. Ready to see your score and explanations?`}
            confirmLabel="Submit Now"
            cancelLabel="Review Answers"
            onConfirm={() => {
              setShowSubmitConfirm(false);
              handleSubmit();
            }}
            onCancel={() => setShowSubmitConfirm(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="page">
      <header>
        <h1 style={{ fontSize: 22 }}>Timed Tests & Mock Exams</h1>
        <p className="muted" style={{ margin: '2px 0 0', fontSize: 14 }}>
          Simulate CSE Professional exam pacing. Target: 80%+.
        </p>
      </header>

      {savedSnapshot && (
        <section
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            borderColor: 'var(--color-primary)',
            background: 'var(--color-primary-soft)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 15, color: 'var(--color-primary)' }}>
              Resume {savedSnapshot.label}
            </strong>
            <span className="chip chip-gold">
              <Clock size={13} /> {formatTime(savedSnapshot.secondsLeft)} left
            </span>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>
            {Object.keys(savedSnapshot.answers).length} of {savedSnapshot.questions.length} answered · saved automatically in Dexie
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ flex: 1.4 }}
              onClick={() => {
                setMode(savedSnapshot.mode);
                setLabel(savedSnapshot.label);
                setQuestions(savedSnapshot.questions);
                setAnswers(savedSnapshot.answers);
                setFlagged(savedSnapshot.flagged);
                setIndex(savedSnapshot.index);
                setSecondsLeft(savedSnapshot.secondsLeft);
                setTotalSeconds(savedSnapshot.totalSeconds);
                setSubmitted(false);
                setActive(true);
              }}
            >
              Resume Test
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ flex: 1 }}
              onClick={() => {
                void clearActiveTestSnapshot();
                setSavedSnapshot(null);
              }}
            >
              Discard
            </button>
          </div>
        </section>
      )}

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ClipboardCheck size={24} style={{ color: 'var(--color-primary)' }} />
          <div>
            <h2 style={{ fontSize: 17 }}>Mixed Professional Mock</h2>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
              Quick 20-item warm-up or full 170-item CSE Professional simulator
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={() =>
              setPendingStart({
                mode: 'mock',
                label: 'Quick Mock (20 Qs)',
                count: 20,
                durationSec: 1200,
              })
            }
          >
            Quick (20 Qs)
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1 }}
            onClick={() =>
              setPendingStart({
                mode: 'mock',
                label: 'Full CSE Mock (170 Qs)',
                count: 170,
                durationSec: 11400,
              })
            }
          >
            Full (170 Qs · 3h10m)
          </button>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-block"
          onClick={() =>
            setPendingStart({
              mode: 'mock',
              label: `Realism Test (${REALISM_MOCK_QUESTIONS.length} Qs)`,
              count: REALISM_MOCK_QUESTIONS.length,
              durationSec: REALISM_MOCK_QUESTIONS.length * 60,
              isRealism: true,
            })
          }
        >
          Realism Test ({REALISM_MOCK_QUESTIONS.length} Qs · {REALISM_MOCK_QUESTIONS.length}m)
        </button>
      </section>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <Swords size={18} style={{ color: 'var(--color-primary)' }} />
            Timed Category & Boss Rounds
          </h2>
          <p className="muted" style={{ margin: 0, fontSize: 12 }}>
            Expand a category to practice weak sub-topics, or tap Start for a timed 10-question round.
          </p>
        </div>
        {CATEGORIES.map((c) => (
          <CategoryAssessmentCard
            key={c.id}
            category={c}
            categoryStat={state.categoryStats[c.id]}
            topicStats={state.topicStats}
            subtitle="10 Qs · 10m"
            actionButton={{
              label: 'Start',
              onClick: () =>
                setPendingStart({
                  mode: 'boss',
                  label: `${c.shortName} Boss Round`,
                  count: 10,
                  durationSec: 600,
                  category: c.id,
                }),
            }}
          />
        ))}
      </section>

      {pendingStart && (
        <ConfirmModal
          title={`Start ${pendingStart.label}?`}
          description={`This timed test has ${pendingStart.count} questions (Smart Shuffled: unseen questions first) and a ${Math.round(
            pendingStart.durationSec / 60
          )}-minute timer. Make sure you are ready before starting.`}
          confirmLabel="Start Test"
          cancelLabel="Exit"
          onConfirm={() => {
            const p = pendingStart;
            setPendingStart(null);
            const seen = state.seenQuestionIds || [];
            const qs = p.isRealism
              ? getRealismMockQuestions(Date.now(), seen)
              : p.mode === 'mock'
              ? getMixedMockQuestions(p.count, Date.now(), seen)
              : getQuestionsForCategory(p.category!, p.count, Date.now(), seen);
            startTest(p.mode, p.label, qs, p.durationSec);
          }}
          onCancel={() => setPendingStart(null)}
        />
      )}
    </div>
  );
};
