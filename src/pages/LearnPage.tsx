import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lightbulb, Sparkles, AlertTriangle, BookOpen, CheckCircle2 } from 'lucide-react';
import { CATEGORIES, topicKey } from '../data/categories';
import { getLessonForTopic } from '../data/lessons';
import { useApp } from '../store/AppContext';
import type { CategoryId } from '../types';

export const LearnPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, completeLesson } = useApp();

  const initialCat = (searchParams.get('category') as CategoryId) || 'numerical';
  const [category, setCategory] = useState<CategoryId>(
    CATEGORIES.some((c) => c.id === initialCat) ? initialCat : 'numerical'
  );

  const catMeta = CATEGORIES.find((c) => c.id === category)!;
  const initialTopic = searchParams.get('topic') || catMeta.topics[0];
  const [topic, setTopic] = useState<string>(
    catMeta.topics.includes(initialTopic) ? initialTopic : catMeta.topics[0]
  );

  useEffect(() => {
    if (!catMeta.topics.includes(topic)) {
      setTopic(catMeta.topics[0]);
    }
  }, [catMeta, topic]);

  const lesson = getLessonForTopic(category, topic);
  const done = Boolean(state.topicStats[topicKey(category, topic)]?.lessonCompleted);

  return (
    <div className="page">
      <header>
        <h1 style={{ fontSize: 22 }}>Learn</h1>
        <p className="muted" style={{ margin: '2px 0 0', fontSize: 14 }}>
          Short lessons, exam shortcuts, and traps to avoid.
        </p>
      </header>

      {/* Compact Category & Topic Dropdowns */}
      <div style={{ display: 'flex', gap: 8 }}>
        <select
          aria-label="Select category"
          className="input-field"
          style={{ minHeight: 44, padding: '6px 10px', fontSize: 14, flex: 1 }}
          value={category}
          onChange={(e) => {
            const nextCat = e.target.value as CategoryId;
            const nextMeta = CATEGORIES.find((c) => c.id === nextCat)!;
            setCategory(nextCat);
            setTopic(nextMeta.topics[0]);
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
          style={{ minHeight: 44, padding: '6px 10px', fontSize: 14, flex: 1.5 }}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          {catMeta.topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {lesson && (
        <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
            <div>
              <span className="chip" style={{ marginBottom: 8 }}>
                {lesson.topic}
              </span>
              <h2 style={{ fontSize: 20 }}>{lesson.title}</h2>
            </div>
            {done && (
              <span className="chip chip-correct">
                <CheckCircle2 size={14} /> Done
              </span>
            )}
          </div>

          <div>
            <h3 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <BookOpen size={16} style={{ color: 'var(--color-primary)' }} /> Short Lesson
            </h3>
            <p style={{ margin: 0 }}>{lesson.shortLesson}</p>
          </div>

          <div
            style={{
              background: 'var(--color-primary-soft)',
              padding: 14,
              borderRadius: 14,
            }}
          >
            <h3 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--color-primary)' }}>
              <Sparkles size={16} /> Exam Shortcut
            </h3>
            <p style={{ margin: 0, fontWeight: 600 }}>{lesson.shortcut}</p>
          </div>

          <div
            style={{
              background: 'var(--color-bg)',
              padding: 14,
              borderRadius: 14,
              border: '1.5px solid var(--color-border)',
            }}
          >
            <h3 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Lightbulb size={16} style={{ color: 'var(--color-gold)' }} /> Memory Aid
            </h3>
            <p style={{ margin: 0, fontWeight: 700 }}>{lesson.memoryAid}</p>
          </div>

          <div>
            <h3 style={{ fontSize: 14, marginBottom: 8 }}>Worked Example</h3>
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                border: '1.5px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontWeight: 700 }}>{lesson.workedExample.problem}</div>
              <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {lesson.workedExample.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              <div style={{ fontWeight: 800, color: 'var(--color-correct)' }}>
                Answer: {lesson.workedExample.answer}
              </div>
            </div>
          </div>

          <div
            style={{
              background: 'var(--color-wrong-bg)',
              padding: 14,
              borderRadius: 14,
            }}
          >
            <h3 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--color-wrong)' }}>
              <AlertTriangle size={16} /> When the Trick Fails
            </h3>
            <p style={{ margin: 0 }}>{lesson.whenTrickFails}</p>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              completeLesson(category, topic);
              navigate(`/practice?category=${category}&topic=${encodeURIComponent(topic)}`);
            }}
          >
            Mark Lesson Done & Practice
          </button>
        </article>
      )}
    </div>
  );
};
