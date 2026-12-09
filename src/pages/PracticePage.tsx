import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Heart,
  Flame,
  Lightbulb,
  Check,
  X,
  RotateCcw,
  PenTool,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { getQuestionsForTopic } from '../data/questionBank';
import { getComboMultiplier } from '../lib/gamification';
import { useApp } from '../store/AppContext';
import { Scratchpad } from '../components/Scratchpad';
import { DataChart } from '../components/DataChart';
import { AbstractDiagram } from '../components/AbstractDiagram';
import { AnswerFeedbackPanel } from '../components/AnswerFeedbackPanel';
import { MathText } from '../components/MathText';
import { ConfirmModal } from '../components/ConfirmModal';
import type { CategoryId, Question } from '../types';

export const PracticePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, recordAnswer, completeRound, saveMistakeNote } = useApp();

  const initialCat = (searchParams.get('category') as CategoryId) || 'numerical';
  const [category, setCategory] = useState<CategoryId>(
    CATEGORIES.some((c) => c.id === initialCat) ? initialCat : 'numerical'
  );
  const catMeta = CATEGORIES.find((c) => c.id === category)!;
  const initialTopic = searchParams.get('topic') || catMeta.topics[0];
  const [topic, setTopic] = useState<string>(
    catMeta.topics.includes(initialTopic) ? initialTopic : catMeta.topics[0]
  );

  const [langFilter, setLangFilter] = useState<'all' | 'en' | 'fil'>('all');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [confirmRefresh, setConfirmRefresh] = useState(false);

  const [sessionSeed, setSessionSeed] = useState<number>(() => Date.now());
  const questions = useMemo(
    () => getQuestionsForTopic(category, topic, 5, sessionSeed, langFilter, state.seenQuestionIds || []),
    // Intentionally keep seenQuestionIds snapshot per sessionSeed so mid-round answers don't reshuffle current set
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [category, topic, sessionSeed, langFilter]
  );

  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [combo, setCombo] = useState(0);
  const [hintStep, setHintStep] = useState(0);
  const [usedAnyHints, setUsedAnyHints] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [lastXp, setLastXp] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missed, setMissed] = useState<Question[]>([]);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const multiplier = getComboMultiplier(combo);

  const restartRound = (nextCat = category, nextTopic = topic) => {
    setCategory(nextCat);
    setTopic(nextTopic);
    setSessionSeed(Date.now());
    setIndex(0);
    setHearts(5);
    setCombo(0);
    setHintStep(0);
    setUsedAnyHints(false);
    setSelected(null);
    setLastXp(0);
    setCorrectCount(0);
    setMissed([]);
    setFinished(false);
  };

  const handleSelect = (choiceIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(choiceIdx);
    const isCorrect = choiceIdx === current.answer;
    const nextCombo = isCorrect ? combo + 1 : 0;
    setCombo(nextCombo);

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    } else {
      setHearts((h) => Math.max(0, h - 1));
      setMissed((m) => [...m, current]);
    }

    const xp = recordAnswer({
      questionId: current.id,
      category: current.category,
      topic: current.topic,
      isCorrect,
      usedHints: hintStep > 0,
      consecutiveCorrect: nextCombo,
    });
    setLastXp(xp);
  };

  const handleNext = () => {
    if (hearts <= 0 || index + 1 >= questions.length) {
      const pct = Math.round((correctCount / questions.length) * 100);
      completeRound({ category, topic, scorePct: pct, usedAnyHints });
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setHintStep(0);
    setLastXp(0);
  };

  const handlePrevious = () => {
    if (index <= 0) return;
    setIndex((i) => i - 1);
    setSelected(null);
    setHintStep(0);
    setLastXp(0);
  };

  if (finished) {
    const pct = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="page">
        <div className="card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className={`chip ${hearts === 0 ? 'chip-wrong' : pct >= 80 ? 'chip-correct' : ''}`} style={{ alignSelf: 'center' }}>
            {hearts === 0 ? 'Out of Hearts — Mistakes Review' : pct >= 90 ? 'Gold Star Round!' : 'Round Complete'}
          </span>
          <h1 style={{ fontSize: 28 }}>{pct}%</h1>
          <p className="muted" style={{ margin: 0 }}>
            {correctCount} of {questions.length} correct in {topic}
          </p>

          {missed.length > 0 && (
            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              <h2 style={{ fontSize: 16 }}>Review Missed Questions</h2>
              {missed.map((q) => (
                <div
                  key={q.id}
                  style={{
                    padding: 12,
                    borderRadius: 14,
                    background: 'var(--color-bg)',
                    border: '1.5px solid var(--color-border)',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{q.question}</div>
                  <div style={{ color: 'var(--color-correct)', fontWeight: 700, fontSize: 13, marginTop: 4 }}>
                    Correct: {q.choices[q.answer].text}
                  </div>
                  <p className="muted" style={{ margin: '4px 0 0', fontSize: 13 }}>
                    {q.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={() => restartRound()}>
              <RotateCcw size={18} /> Practice Again
            </button>
            <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => navigate('/')}>
              Topic Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {/* Compact topic picker */}
      <div style={{ display: 'flex', gap: 8 }}>
        <select
          aria-label="Select category"
          className="input-field"
          style={{ minHeight: 42, padding: '6px 10px', fontSize: 14, flex: 1 }}
          value={category}
          onChange={(e) => {
            const nextCat = e.target.value as CategoryId;
            const nextMeta = CATEGORIES.find((c) => c.id === nextCat)!;
            restartRound(nextCat, nextMeta.topics[0]);
          }}
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.shortName}
            </option>
          ))}
        </select>
        <select
          aria-label="Select topic"
          className="input-field"
          style={{ minHeight: 42, padding: '6px 10px', fontSize: 14, flex: 1.4 }}
          value={topic}
          onChange={(e) => restartRound(category, e.target.value)}
        >
          {catMeta.topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="icon-btn"
          style={{ width: 42, height: 42, flexShrink: 0 }}
          aria-label="Refresh question set"
          title="Load a fresh set of questions"
          onClick={() => {
            if (index > 0 || selected !== null) {
              setConfirmRefresh(true);
            } else {
              restartRound();
            }
          }}
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {confirmRefresh && (
        <ConfirmModal
          title="Load New Question Set?"
          description="This will deal a fresh set of 5 questions (prioritizing unseen ones) and reset your current round hearts and combo."
          confirmLabel="Refresh Set"
          cancelLabel="Keep Going"
          onConfirm={() => {
            setConfirmRefresh(false);
            restartRound();
          }}
          onCancel={() => setConfirmRefresh(false)}
        />
      )}

      {/* Verbal language filter */}
      {category === 'verbal' && (
        <div style={{ display: 'flex', gap: 6 }}>
          {([
            ['all', 'Mixed (EN + FIL)'],
            ['en', 'English'],
            ['fil', 'Filipino'],
          ] as const).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              className={`btn btn-sm ${langFilter === val ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1, minHeight: 36, fontSize: 12, padding: '4px 8px' }}
              onClick={() => {
                setLangFilter(val);
                restartRound(category, topic);
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      )}

      {/* HUD: Hearts, Combo, Progress bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', gap: 4 }} aria-label={`${hearts} hearts remaining`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Heart
              key={i}
              size={20}
              fill={i < hearts ? 'var(--color-wrong)' : 'none'}
              style={{ color: i < hearts ? 'var(--color-wrong)' : 'var(--color-border)' }}
            />
          ))}
        </div>
        <span className="chip chip-gold">
          <Flame size={14} /> x{multiplier} Combo
        </span>
        <span className="muted" style={{ fontSize: 13, fontWeight: 800 }}>
          {index + 1}/{questions.length}
        </span>
      </div>

      <div className="xp-track">
        <div className="xp-fill" style={{ width: `${((index + (selected !== null ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      {/* Question Card */}
      {current && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="chip">{current.topic}</span>
              {current.examStyle && (
                <span className="chip chip-gold" style={{ fontSize: 11 }}>
                  Exam Style
                </span>
              )}
            </div>
            {current.source && (
              <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>
                Ref: {current.source}
              </span>
            )}
          </div>

          <h2 style={{ fontSize: 18, whiteSpace: 'pre-line', lineHeight: 1.45 }}>
            <MathText text={current.question} />
          </h2>

          {current.chartData && <DataChart data={current.chartData} />}
          {current.svgDiagram && <AbstractDiagram svg={current.svgDiagram} />}

          {/* Scratchpad toggle for Numerical & Analytical */}
          {(current.category === 'numerical' || current.category === 'analytical') && (
            <div>
              {!showScratchpad ? (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setShowScratchpad(true)}
                >
                  <PenTool size={15} /> Open Scratchpad
                </button>
              ) : (
                <Scratchpad onClose={() => setShowScratchpad(false)} />
              )}
            </div>
          )}

          {/* 3-Step Hint Ladder (Never costs XP) */}
          {selected === null && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                disabled={hintStep >= 3}
                onClick={() => {
                  setHintStep((s) => Math.min(3, s + 1));
                  setUsedAnyHints(true);
                }}
              >
                <Lightbulb size={16} />
                {hintStep === 0
                  ? 'Need a hint? (Free)'
                  : hintStep < 3
                  ? `Next Hint (${hintStep}/3)`
                  : 'All 3 Hints Shown'}
              </button>

              {hintStep > 0 && (
                <div
                  style={{
                    background: 'var(--color-primary-soft)',
                    padding: 12,
                    borderRadius: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 14,
                  }}
                >
                  {current.hints.slice(0, hintStep).map((h, i) => (
                    <div key={i}>
                      <strong>Hint {i + 1}:</strong> {h}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Choices */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {current.choices.map((c, idx) => {
              const isAnswered = selected !== null;
              const isCorrectChoice = idx === current.answer;
              const isPicked = idx === selected;

              let cls = 'choice-btn';
              if (isAnswered) {
                if (isCorrectChoice) cls += ' correct';
                else if (isPicked) cls += ' wrong';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  className={cls}
                  disabled={isAnswered}
                  onClick={() => handleSelect(idx)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {c.svgDiagram && <AbstractDiagram svg={c.svgDiagram} compact label={c.text} />}
                    <MathText text={c.text} />
                  </span>
                  {isAnswered && isCorrectChoice && <Check size={20} strokeWidth={2.8} aria-label="Correct choice" />}
                  {isAnswered && isPicked && !isCorrectChoice && <X size={20} strokeWidth={2.8} aria-label="Incorrect choice" />}
                </button>
              );
            })}
          </div>

          {/* Unified Wrong-Answer & Correct Feedback Panel */}
          {selected !== null && (
            <AnswerFeedbackPanel
              key={`${current.id}-${selected}`}
              question={current}
              selectedIndex={selected}
              earnedXp={lastXp}
              savedNote={state.mistakeNotes[current.id] || ''}
              onSaveNote={(note) => saveMistakeNote(current.id, note)}
              onPrevious={handlePrevious}
              canGoPrevious={index > 0}
              onNext={handleNext}
              nextLabel={
                hearts <= 0
                  ? 'View Mistakes Review'
                  : index + 1 >= questions.length
                  ? 'Finish Round'
                  : 'Next question'
              }
            />
          )}
        </section>
      )}
    </div>
  );
};
