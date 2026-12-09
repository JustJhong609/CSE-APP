import React, { useState } from 'react';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const WelcomePage: React.FC = () => {
  const { setNickname } = useApp();
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setNickname(name.trim());
  };

  return (
    <main className="page" style={{ justifyContent: 'center', minHeight: '92dvh' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: 24 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'var(--color-primary-soft)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <GraduationCap size={30} />
        </div>

        <div>
          <span className="chip" style={{ marginBottom: 10 }}>
            CSE Professional Level
          </span>
          <h1 style={{ fontSize: 28 }}>Welcome to CSE Tutor</h1>
          <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
            Practice Numerical, Verbal, Analytical, and General Information offline at your own pace.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label htmlFor="nickname-input" style={{ fontWeight: 700, fontSize: 14 }}>
            What should we call you?
          </label>
          <input
            id="nickname-input"
            type="text"
            className="input-field"
            placeholder="Enter your name or nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={32}
            autoFocus
            required
          />
          <button type="submit" className="btn btn-primary btn-block" disabled={!name.trim()}>
            Start Studying
          </button>
        </form>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            color: 'var(--color-muted)',
            background: 'var(--color-bg)',
            padding: '10px 12px',
            borderRadius: 12,
          }}
        >
          <ShieldCheck size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
          <span>Your name and progress stay on this device.</span>
        </div>
      </div>
    </main>
  );
};
