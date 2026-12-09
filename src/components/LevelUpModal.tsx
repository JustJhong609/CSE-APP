import React from 'react';
import { Award } from 'lucide-react';
import { useApp } from '../store/AppContext';

const COLORS = ['#0F766E', '#5ED3C6', '#1F7A4D', '#D97706', '#6FD69B'];

export const LevelUpModal: React.FC = () => {
  const { levelUpModal, dismissLevelUp } = useApp();
  if (!levelUpModal) return null;

  const pieces = Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: `${(i * 3.7) % 100}%`,
    delay: `${(i % 7) * 0.08}s`,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <>
      <div className="confetti-layer" aria-hidden="true">
        {pieces.map((p) => (
          <span
            key={p.id}
            className="confetti-piece"
            style={{
              left: p.left,
              animationDelay: p.delay,
              backgroundColor: p.color,
            }}
          />
        ))}
      </div>
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="levelup-title">
        <div className="modal-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Award size={34} />
          </div>
          <span className="chip">Level Up!</span>
          <h2 id="levelup-title" style={{ fontSize: 26 }}>
            You reached {levelUpModal}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Consistent practice is paying off. Keep sharpening your Civil Service Exam skills!
          </p>
          <button type="button" className="btn btn-primary btn-block" onClick={dismissLevelUp}>
            Keep Going
          </button>
        </div>
      </div>
    </>
  );
};
