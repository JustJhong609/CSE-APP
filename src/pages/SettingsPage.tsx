import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Upload, Trash2, ShieldCheck, Bell, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { scheduleDailyReminder } from '../lib/notifications';
import { exportProgressFile } from '../lib/nativeExport';
import { ImportQuestionsModal } from '../components/ImportQuestionsModal';

export const SettingsPage: React.FC = () => {
  const {
    state,
    setNickname,
    updateSettings,
    exportData,
    importData,
    importQuestionBank,
    dbQuestionCount,
    resetAllProgress,
  } = useApp();
  const [nameInput, setNameInput] = useState(state.nickname);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetInput, setResetInput] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setNickname(nameInput.trim());
    setStatusMsg('Name updated.');
  };

  const handleExport = async () => {
    const msg = await exportProgressFile(exportData());
    setStatusMsg(msg);
  };

  const handleReminderToggle = async (enabled: boolean) => {
    const res = await scheduleDailyReminder(enabled, state.settings.reminderTime || '19:00');
    updateSettings({ reminderEnabled: enabled && res.ok });
    setStatusMsg(res.message);
  };

  const handleReminderTime = async (time: string) => {
    updateSettings({ reminderTime: time });
    if (state.settings.reminderEnabled) {
      const res = await scheduleDailyReminder(true, time);
      setStatusMsg(res.message);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importData(String(reader.result || ''));
      setStatusMsg(res.ok ? 'Backup imported successfully!' : res.error || 'Import failed.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="page">
      <header style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Link to="/" className="icon-btn" aria-label="Back to Home">
          <ArrowLeft size={20} />
        </Link>
        <h1 style={{ fontSize: 22 }}>Settings</h1>
      </header>

      {statusMsg && (
        <div className="chip chip-correct" style={{ padding: '10px 14px', borderRadius: 12 }}>
          {statusMsg}
        </div>
      )}

      {/* Profile */}
      <form className="card" onSubmit={handleSaveName} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: 16 }}>Nickname</h2>
        <input
          type="text"
          className="input-field"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          maxLength={32}
        />
        <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
          Save Name
        </button>
      </form>

      {/* Preferences */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: 16 }}>Preferences</h2>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}>
          <span style={{ fontWeight: 700 }}>Sound Effects</span>
          <input
            type="checkbox"
            checked={state.settings.soundEnabled}
            onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
            style={{ width: 22, height: 22, accentColor: 'var(--color-primary)' }}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}>
          <span style={{ fontWeight: 700 }}>Reduced Motion</span>
          <input
            type="checkbox"
            checked={state.settings.reducedMotion}
            onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
            style={{ width: 22, height: 22, accentColor: 'var(--color-primary)' }}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}>
          <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Bell size={16} style={{ color: 'var(--color-primary)' }} /> Daily Study Reminder
          </span>
          <input
            type="checkbox"
            checked={Boolean(state.settings.reminderEnabled)}
            onChange={(e) => void handleReminderToggle(e.target.checked)}
            style={{ width: 22, height: 22, accentColor: 'var(--color-primary)' }}
          />
        </label>

        {state.settings.reminderEnabled && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span className="muted" style={{ fontSize: 14, fontWeight: 700 }}>Reminder Time</span>
            <input
              type="time"
              className="input-field"
              style={{ width: 'auto', minHeight: 40, padding: '6px 10px' }}
              value={state.settings.reminderTime || '19:00'}
              onChange={(e) => void handleReminderTime(e.target.value)}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span style={{ fontWeight: 700 }}>Appearance</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['system', 'light', 'dark'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`btn btn-sm ${state.settings.theme === t ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => updateSettings({ theme: t })}
              >
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontWeight: 700 }}>Color Theme</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {([
              { id: 'teal', name: 'Teal', swatch: '#0F766E' },
              { id: 'rose', name: 'Rose', swatch: '#B83265' },
              { id: 'indigo', name: 'Indigo', swatch: '#4F5BD5' },
              { id: 'amber', name: 'Amber brown', swatch: '#9A5B0B' },
            ] as const).map((opt) => {
              const selected = (state.settings.accent || 'teal') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSettings({ accent: opt.id })}
                  className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-outline'}`}
                  style={{ justifyContent: 'flex-start', gap: 10 }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      backgroundColor: opt.swatch,
                      border: '2px solid rgba(255,255,255,0.8)',
                      flexShrink: 0,
                    }}
                  />
                  <span>{opt.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Backup & Reset */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: 16 }}>Data & Privacy (IndexedDB / Dexie)</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-muted)' }}>
          <ShieldCheck size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
          <span>Your name, progress, and {dbQuestionCount} stored questions stay on this device.</span>
        </div>

        <button type="button" className="btn btn-secondary btn-block" onClick={handleExport}>
          <Download size={18} /> Export Progress (JSON)
        </button>

        <label className="btn btn-outline btn-block" style={{ cursor: 'pointer' }}>
          <Upload size={18} /> Import Progress (JSON)
          <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
        </label>

        <button
          type="button"
          className="btn btn-outline btn-block"
          onClick={() => setShowImportModal(true)}
        >
          <Upload size={18} /> Import Custom Question Bank (JSON)
        </button>
      </section>

      {/* Danger Zone */}
      <section
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          borderColor: 'var(--color-wrong)',
          background: 'var(--color-wrong-bg)',
        }}
      >
        <h2
          style={{
            fontSize: 16,
            color: 'var(--color-wrong)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <AlertTriangle size={18} /> Danger Zone
        </h2>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          Permanently erase your nickname, XP, streak, badges, review queue, and mistake notes from this device.
        </p>
        <button
          type="button"
          className="btn btn-danger btn-block"
          style={{ border: '1.5px solid var(--color-wrong)' }}
          onClick={() => {
            setResetInput('');
            setConfirmReset(true);
          }}
        >
          <Trash2 size={18} /> Reset All Progress
        </button>
      </section>

      {confirmReset && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reset-modal-title">
          <div className="modal-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 id="reset-modal-title" style={{ fontSize: 18, color: 'var(--color-wrong)' }}>
                Confirm Reset
              </h2>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 36, height: 36 }}
                onClick={() => setConfirmReset(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="muted" style={{ margin: 0, fontSize: 14 }}>
              This action cannot be undone. To confirm, type your nickname{' '}
              <strong style={{ color: 'var(--color-text)' }}>{state.nickname}</strong> below:
            </p>

            <input
              type="text"
              className="input-field"
              placeholder={`Type "${state.nickname}" to confirm`}
              value={resetInput}
              onChange={(e) => setResetInput(e.target.value)}
              autoFocus
            />

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ flex: 1 }}
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{ flex: 1.3 }}
                disabled={resetInput.trim() !== state.nickname}
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                  setResetInput('');
                }}
              >
                Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
      {showImportModal && (
        <ImportQuestionsModal
          onClose={() => setShowImportModal(false)}
          onImport={async (jsonText, destination) => {
            const res = await importQuestionBank(jsonText, destination);
            if (res.ok) {
              setStatusMsg(`Imported ${res.count} questions into ${destination.topic}!`);
            }
            return res;
          }}
        />
      )}
    </div>
  );
};
