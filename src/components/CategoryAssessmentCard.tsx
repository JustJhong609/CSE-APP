import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import { topicKey, type CategoryMeta } from '../data/categories';

interface StatPair {
  attempted: number;
  correct: number;
}

interface CategoryAssessmentCardProps {
  category: CategoryMeta;
  categoryStat: StatPair;
  topicStats: Record<string, StatPair>;
  subtitle?: string;
  actionButton?: {
    label: string;
    onClick: () => void;
  };
  defaultExpanded?: boolean;
}

export const CategoryAssessmentCard: React.FC<CategoryAssessmentCardProps> = ({
  category,
  categoryStat,
  topicStats,
  subtitle,
  actionButton,
  defaultExpanded = false,
}) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(defaultExpanded);

  const pct =
    categoryStat.attempted > 0
      ? Math.round((categoryStat.correct / categoryStat.attempted) * 100)
      : 0;
  const onTarget = categoryStat.attempted > 0 && pct >= 80;

  const sortedTopics = useMemo(() => {
    return category.topics
      .map((topic) => {
        const stat = topicStats[topicKey(category.id, topic)] || { attempted: 0, correct: 0 };
        const topicPct =
          stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
        // Bucket: 0 = weak (<80%), 1 = unpracticed, 2 = mastered (>=80%)
        const bucket = topicPct === null ? 1 : topicPct < 80 ? 0 : 2;
        return { topic, stat, pct: topicPct, bucket };
      })
      .sort((a, b) => {
        if (a.bucket !== b.bucket) return a.bucket - b.bucket;
        if (a.pct !== null && b.pct !== null && a.pct !== b.pct) return a.pct - b.pct;
        return 0;
      });
  }, [category, topicStats]);

  const weakCount = sortedTopics.filter((t) => t.bucket === 0).length;

  return (
    <div
      style={{
        borderRadius: 16,
        border: '1.5px solid var(--color-border)',
        background: 'var(--color-card)',
        overflow: 'hidden',
        transition: 'border-color 0.2s var(--ease-out-quart)',
      }}
    >
      {/* Header Row */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((v) => !v);
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px',
          cursor: 'pointer',
          minHeight: 68,
        }}
      >
        <ProgressRing pct={pct} size={50} strokeWidth={5} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 14, lineHeight: 1.25 }}>{category.name}</strong>
            <span
              className={`chip ${onTarget ? 'chip-correct' : ''}`}
              style={{ fontSize: 11, padding: '2px 7px' }}
            >
              {onTarget ? (
                <>
                  <CheckCircle2 size={11} /> On Target
                </>
              ) : (
                'Target 80%'
              )}
            </span>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
            {subtitle ? `${subtitle} · ` : ''}
            {categoryStat.correct}/{categoryStat.attempted} correct
            {weakCount > 0 ? ` · ${weakCount} weak` : ''}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {actionButton && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ minHeight: 44, padding: '0 14px' }}
              onClick={(e) => {
                e.stopPropagation();
                actionButton.onClick();
              }}
            >
              {actionButton.label}
            </button>
          )}
          <span
            aria-hidden="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 44,
              color: 'var(--color-muted)',
              transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.22s var(--ease-out-quart)',
            }}
          >
            <ChevronDown size={18} />
          </span>
        </div>
      </div>

      {/* Expandable Topic Breakdown */}
      {expanded && (
        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-bg)',
            padding: '10px 12px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            className="muted"
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
            }}
          >
            Topic Breakdown · Tap any topic to practice
          </div>

          {sortedTopics.map(({ topic, stat, pct: topicPct, bucket }) => {
            const isWeak = bucket === 0;
            const isMastered = bucket === 2;
            const barColor = isMastered
              ? 'var(--color-correct)'
              : isWeak
              ? 'var(--color-wrong)'
              : 'var(--color-border)';

            return (
              <button
                key={topic}
                type="button"
                onClick={() =>
                  navigate(`/practice?category=${category.id}&topic=${encodeURIComponent(topic)}`)
                }
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  minHeight: 48,
                  padding: '8px 10px',
                  borderRadius: 12,
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-card)',
                  color: 'var(--color-text)',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 5,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {topic}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 800,
                        flexShrink: 0,
                        color: isMastered
                          ? 'var(--color-correct)'
                          : isWeak
                          ? 'var(--color-wrong)'
                          : 'var(--color-muted)',
                      }}
                    >
                      {isMastered && <CheckCircle2 size={12} />}
                      {isWeak && <AlertCircle size={12} />}
                      {topicPct !== null ? `${topicPct}% · ${stat.attempted} Qs` : 'Not practiced'}
                    </span>
                  </div>

                  <div
                    style={{
                      height: 6,
                      width: '100%',
                      borderRadius: 999,
                      background: 'var(--color-bg)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${topicPct ?? 0}%`,
                        background: barColor,
                        borderRadius: 999,
                        transition: 'width 0.3s var(--ease-out-quart)',
                      }}
                    />
                  </div>
                </div>

                <ArrowRight size={15} style={{ color: 'var(--color-muted)', flexShrink: 0 }} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
