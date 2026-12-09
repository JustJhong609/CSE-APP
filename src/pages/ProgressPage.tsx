import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ArrowLeft, TrendingDown, Calendar, ChevronDown } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { CATEGORIES } from '../data/categories';
import { BADGE_DEFS, addDaysIso, todayIso } from '../lib/gamification';
import { CategoryAssessmentCard } from '../components/CategoryAssessmentCard';
import { BadgeMedallion } from '../components/BadgeMedallion';

export const ProgressPage: React.FC = () => {
  const { state } = useApp();
  const [badgesExpanded, setBadgesExpanded] = useState(false);

  const sortedBadges = [...BADGE_DEFS].sort((a, b) => {
    const aUnlocked = state.badges.includes(a.id) ? 0 : 1;
    const bUnlocked = state.badges.includes(b.id) ? 0 : 1;
    return aUnlocked - bUnlocked;
  });
  const unlockedBadges = sortedBadges.filter((b) => state.badges.includes(b.id));

  const weakTopics = Object.entries(state.topicStats)
    .filter(([, s]) => s.attempted >= 2)
    .map(([key, s]) => ({
      key,
      topic: key.split(':')[1] || key,
      pct: Math.round((s.correct / s.attempted) * 100),
      attempted: s.attempted,
    }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 4);

  return (
    <div className="page">
      <header style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Link to="/" className="icon-btn" aria-label="Back to Home">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 style={{ fontSize: 22 }}>Progress & Badges</h1>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>
            Benchmark: 80% practice target
          </p>
        </div>
      </header>

      {/* Category scores vs 80% target */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 16, marginBottom: 2 }}>Category Accuracy vs. 80% Target</h2>
          <p className="muted" style={{ margin: 0, fontSize: 12 }}>
            Tap any category to view sub-topic breakdown and jump into practice.
          </p>
        </div>
        {CATEGORIES.map((cat) => (
          <CategoryAssessmentCard
            key={cat.id}
            category={cat}
            categoryStat={state.categoryStats[cat.id]}
            topicStats={state.topicStats}
          />
        ))}
      </section>

      {/* Weakest Topics */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingDown size={18} style={{ color: 'var(--color-wrong)' }} />
          Weakest Topics
        </h2>
        {weakTopics.length === 0 ? (
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            Practice a few topics to see where to focus next.
          </p>
        ) : (
          weakTopics.map((w) => (
            <div
              key={w.key}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--color-bg)',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 14 }}>{w.topic}</span>
              <span className={`chip ${w.pct < 80 ? 'chip-wrong' : 'chip-correct'}`}>
                {w.pct}% ({w.attempted} Qs)
              </span>
            </div>
          ))
        )}
      </section>

      {/* 28-Day Streak Calendar Heatmap */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={18} style={{ color: 'var(--color-primary)' }} />
            28-Day Activity
          </h2>
          <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>
            Longest: {state.streak.longest}d
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {Array.from({ length: 28 }, (_, i) => {
            const iso = addDaysIso(todayIso(), i - 27);
            const count = (state.activityLog || {})[iso] || 0;
            const bg =
              count >= 10
                ? 'var(--color-primary)'
                : count > 0
                ? 'var(--color-primary-tint)'
                : 'var(--color-bg)';
            return (
              <div
                key={iso}
                title={`${iso}: ${count} questions`}
                style={{
                  aspectRatio: '1',
                  borderRadius: 8,
                  background: bg,
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 10,
                  fontWeight: 800,
                  color: count >= 10 ? 'var(--color-primary-contrast)' : 'var(--color-muted)',
                }}
              >
                {count > 0 ? count : ''}
              </div>
            );
          })}
        </div>
      </section>

      {/* Collapsible Badges & Achievements */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button
          type="button"
          aria-expanded={badgesExpanded}
          onClick={() => setBadgesExpanded((v) => !v)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            width: '100%',
            minHeight: 44,
            padding: 0,
            border: 'none',
            background: 'transparent',
            color: 'var(--color-text)',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div>
            <h2 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
              <Award size={18} style={{ color: 'var(--color-primary)' }} />
              Badges & Achievements ({state.badges.length}/{BADGE_DEFS.length})
            </h2>
            <p className="muted" style={{ margin: '2px 0 0', fontSize: 12 }}>
              {badgesExpanded ? 'Tap to collapse' : 'Tap to view all achievements'}
            </p>
          </div>
          <span
            aria-hidden="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              color: 'var(--color-muted)',
              transform: badgesExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.22s var(--ease-out-quart)',
            }}
          >
            <ChevronDown size={18} />
          </span>
        </button>

        {!badgesExpanded && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {unlockedBadges.length === 0 ? (
              <span className="muted" style={{ fontSize: 13 }}>
                Complete practice rounds and mocks to unlock your first medallion!
              </span>
            ) : (
              <>
                {unlockedBadges.slice(0, 5).map((b) => (
                  <div key={b.id} title={b.name}>
                    <BadgeMedallion icon={b.icon} tier={b.tier} unlocked size={38} />
                  </div>
                ))}
                {unlockedBadges.length > 5 && (
                  <span className="chip" style={{ fontSize: 11 }}>
                    +{unlockedBadges.length - 5} more
                  </span>
                )}
              </>
            )}
          </div>
        )}

        {badgesExpanded &&
          sortedBadges.map((b) => {
            const unlocked = state.badges.includes(b.id);
            const prog = b.getProgress ? b.getProgress(state) : null;
            const pct = prog ? Math.round((prog.current / Math.max(1, prog.target)) * 100) : 0;
            return (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: '12px',
                  borderRadius: 14,
                  border: '1.5px solid var(--color-border)',
                  opacity: unlocked ? 1 : 0.82,
                  background: unlocked ? 'var(--color-primary-soft)' : 'var(--color-bg)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <BadgeMedallion icon={b.icon} tier={b.tier} unlocked={unlocked} size={44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, fontSize: 14 }}>{b.name}</span>
                      {unlocked && (
                        <span className="chip chip-correct" style={{ fontSize: 10, padding: '1px 6px' }}>
                          Unlocked
                        </span>
                      )}
                    </div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {b.description}
                    </div>
                  </div>
                </div>
                {!unlocked && prog && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="xp-track" style={{ height: 6 }}>
                      <div className="xp-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="muted" style={{ fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap' }}>
                      {prog.current}/{prog.target}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
      </section>
    </div>
  );
};
