import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  Snowflake,
  Trophy,
  Settings,
  Star,
  Lock,
  CheckCircle2,
  Swords,
  Target,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getLevelInfo } from '../lib/gamification';
import { CATEGORIES, topicKey } from '../data/categories';
import { ConfirmModal } from '../components/ConfirmModal';
import type { CategoryId } from '../types';

export const HomePage: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<CategoryId>('numerical');
  const [confirmBoss, setConfirmBoss] = useState<boolean>(false);

  const { level, progressPct, xpForNext } = getLevelInfo(state.xp);
  const currentCat = CATEGORIES.find((c) => c.id === activeCategory)!;

  // Find weakest practiced topic below 80%
  const weakest = Object.entries(state.topicStats)
    .filter(([, s]) => s.attempted >= 2)
    .map(([key, s]) => {
      const [cat, top] = key.split(':');
      return { cat: cat as CategoryId, topic: top, pct: Math.round((s.correct / s.attempted) * 100) };
    })
    .sort((a, b) => a.pct - b.pct)[0];

  return (
    <div className="page">
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p className="muted" style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>
            CSE Professional
          </p>
          <h1 style={{ fontSize: 22 }}>Hi, {state.nickname}!</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/progress" className="icon-btn" aria-label="Progress and Badges">
            <Trophy size={20} />
          </Link>
          <Link to="/settings" className="icon-btn" aria-label="Settings">
            <Settings size={20} />
          </Link>
        </div>
      </header>

      {/* Level & XP + Streak */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="chip">{level.name}</span>
            <span style={{ fontWeight: 800, fontSize: 15 }}>{state.xp} XP</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="chip chip-gold" title="Daily streak (10 questions/day)">
              <Flame size={15} /> {state.streak.current}d
            </span>
            <span
              className="chip"
              title="Weekly streak freeze"
              style={{ opacity: state.streak.freezesAvailable > 0 ? 1 : 0.45 }}
            >
              <Snowflake size={14} /> {state.streak.freezesAvailable}
            </span>
          </div>
        </div>

        <div>
          <div className="xp-track">
            <div className="xp-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12,
              marginTop: 6,
              color: 'var(--color-muted)',
              fontWeight: 700,
            }}
          >
            <span>Today: {state.streak.todayQuestionCount}/10 questions</span>
            <span>{xpForNext > 0 ? `${xpForNext} XP to next level` : 'Max level reached!'}</span>
          </div>
        </div>
      </section>

      {/* Adaptive Weakest Topic CTA */}
      {weakest && weakest.pct < 80 && (
        <section
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            borderColor: 'var(--color-primary)',
            background: 'var(--color-primary-soft)',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--color-primary)' }}>
              FIX MY WEAKEST TOPIC ({weakest.pct}%)
            </div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{weakest.topic}</div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              navigate(`/practice?category=${weakest.cat}&topic=${encodeURIComponent(weakest.topic)}`)
            }
          >
            Drill Now
          </button>
        </section>
      )}

      {/* Daily Quests */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={18} style={{ color: 'var(--color-primary)' }} />
            Daily Quests
          </h2>
          <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>
            +20 XP each
          </span>
        </div>
        {state.dailyQuests.quests.map((q) => {
          const questRoute =
            q.type === 'numerical'
              ? '/practice?category=numerical'
              : q.type === 'review'
              ? '/review'
              : '/practice';
          return (
            <div
              key={q.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 12,
                background: q.completed ? 'var(--color-correct-bg)' : 'var(--color-bg)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
                <CheckCircle2
                  size={18}
                  style={{
                    color: q.completed ? 'var(--color-correct)' : 'var(--color-muted)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{q.title}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-muted)' }}>
                    {q.progress}/{q.target} {q.completed ? '· Completed' : ''}
                  </div>
                </div>
              </div>
              {q.completed ? (
                <span className="chip chip-correct" style={{ fontSize: 11, flexShrink: 0 }}>
                  Done
                </span>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ minHeight: 38, padding: '0 14px', flexShrink: 0 }}
                  onClick={() => navigate(questRoute)}
                >
                  Go
                </button>
              )}
            </div>
          );
        })}
      </section>

      {/* Topic Map */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 17 }}>Topic Map</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`btn btn-sm ${activeCategory === cat.id ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '8px 4px', fontSize: 12 }}
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 16 }}>{currentCat.name}</h3>
            <p className="muted" style={{ margin: '2px 0 0', fontSize: 13 }}>
              {currentCat.subtitle}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
            {currentCat.topics.map((topic, idx) => {
              const key = topicKey(currentCat.id, topic);
              const stats = state.topicStats[key];
              const prevTopic = idx > 0 ? currentCat.topics[idx - 1] : null;
              const prevStats = prevTopic ? state.topicStats[topicKey(currentCat.id, prevTopic)] : null;
              const unlocked =
                idx === 0 ||
                Boolean(prevStats && (prevStats.lessonCompleted || prevStats.attempted > 0));
              const hasGoldStar = (stats?.bestScorePct ?? 0) >= 90;

              return (
                <div
                  key={topic}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '12px 14px',
                    borderRadius: 14,
                    border: '1.5px solid var(--color-border)',
                    background: unlocked ? 'var(--color-card)' : 'var(--color-bg)',
                    opacity: unlocked ? 1 : 0.6,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: hasGoldStar
                          ? 'var(--color-gold-bg)'
                          : 'var(--color-primary-soft)',
                        color: hasGoldStar ? 'var(--color-gold)' : 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: 13,
                        flexShrink: 0,
                      }}
                    >
                      {!unlocked ? (
                        <Lock size={16} />
                      ) : hasGoldStar ? (
                        <Star size={17} fill="currentColor" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{topic}</div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {stats?.bestScorePct
                          ? `Best: ${stats.bestScorePct}%`
                          : unlocked
                          ? 'Ready to learn'
                          : 'Complete previous topic'}
                      </div>
                    </div>
                  </div>

                  {unlocked && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          navigate(`/learn?category=${currentCat.id}&topic=${encodeURIComponent(topic)}`)
                        }
                      >
                        Learn
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          navigate(
                            `/practice?category=${currentCat.id}&topic=${encodeURIComponent(topic)}`
                          )
                        }
                      >
                        Go
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Category Boss Round */}
            <div
              style={{
                marginTop: 6,
                padding: '14px',
                borderRadius: 16,
                background: 'var(--color-primary-soft)',
                border: '1.5px solid var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Swords size={22} style={{ color: 'var(--color-primary)' }} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>
                    {currentCat.shortName} Boss Round
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    Timed 10-question category challenge
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setConfirmBoss(true)}
              >
                Battle
              </button>
            </div>
          </div>
        </div>
      </section>

      {confirmBoss && (
        <ConfirmModal
          title={`Start ${currentCat.shortName} Boss Round?`}
          description={`This timed challenge has 10 ${currentCat.name} questions and a 10-minute timer. Score 80%+ to earn the Boss Slayer badge!`}
          confirmLabel="Start Battle"
          cancelLabel="Exit"
          onConfirm={() => {
            setConfirmBoss(false);
            navigate(`/test?mode=boss&category=${currentCat.id}`);
          }}
          onCancel={() => setConfirmBoss(false)}
        />
      )}
    </div>
  );
};
