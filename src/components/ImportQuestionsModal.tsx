import React, { useState } from 'react';
import { X, Copy, Check, Upload } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import type { CategoryId } from '../types';

interface ImportQuestionsModalProps {
  onClose: () => void;
  onImport: (
    jsonText: string,
    destination: { category: CategoryId; topic: string }
  ) => Promise<{ ok: boolean; count?: number; error?: string }>;
}

const SAMPLE_JSON = `[
  {
    "question": "Under the 1987 Constitution, how many Senators compose the Senate?",
    "choices": [
      { "text": "24 Senators" },
      { "text": "12 Senators", "whyWrong": "12 are elected every 3 years, but the full Senate has 24." },
      { "text": "36 Senators", "whyWrong": "The Constitution sets the Senate at 24." },
      { "text": "50 Senators", "whyWrong": "Too high." }
    ],
    "answer": 0,
    "hints": [
      "Check Article VI, Section 2.",
      "Half are elected every 3 years (12).",
      "12 x 2 = 24."
    ],
    "explanation": "Article VI, Section 2 sets the Senate at 24 Senators elected at large.",
    "shortcut": "Senate = 24 total.",
    "source": "1987 Philippine Constitution, Art. VI, Sec. 2"
  }
]`;

export const ImportQuestionsModal: React.FC<ImportQuestionsModalProps> = ({
  onClose,
  onImport,
}) => {
  const [category, setCategory] = useState<CategoryId>('general-info');
  const catMeta = CATEGORIES.find((c) => c.id === category)!;
  const [topic, setTopic] = useState<string>(catMeta.topics[0]);
  const [jsonText, setJsonText] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCategoryChange = (nextCat: CategoryId) => {
    setCategory(nextCat);
    const nextMeta = CATEGORIES.find((c) => c.id === nextCat)!;
    setTopic(nextMeta.topics[0]);
  };

  const handleCopySample = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_JSON);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore if clipboard blocked
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setJsonText(String(reader.result || ''));
      setError(null);
    };
    reader.readAsText(file);
  };

  const handleSubmit = async () => {
    if (!jsonText.trim()) {
      setError('Paste JSON or upload a .json file first.');
      return;
    }
    setBusy(true);
    setError(null);
    const res = await onImport(jsonText, { category, topic });
    setBusy(false);
    if (res.ok) {
      onClose();
    } else {
      setError(res.error || 'Import failed.');
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="import-q-title">
      <div
        className="modal-card"
        style={{
          maxWidth: 460,
          maxHeight: '88dvh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 id="import-q-title" style={{ fontSize: 18 }}>
            Import Question Bank (JSON)
          </h2>
          <button type="button" className="icon-btn" style={{ width: 36, height: 36 }} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Destination Picker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ fontSize: 13, fontWeight: 800 }}>Where should these questions be stored?</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>Category</span>
              <select
                className="input-field"
                style={{ minHeight: 42, padding: '6px 10px', fontSize: 14 }}
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as CategoryId)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>Topic</span>
              <select
                className="input-field"
                style={{ minHeight: 42, padding: '6px 10px', fontSize: 14 }}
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
          </div>
        </div>

        {/* JSON Format Reference */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 800 }}>Required JSON Format</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ minHeight: 32, padding: '4px 10px', fontSize: 12 }}
              onClick={handleCopySample}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy Format'}
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              padding: 10,
              borderRadius: 12,
              background: 'var(--color-bg)',
              border: '1.5px solid var(--color-border)',
              fontSize: 11,
              overflowX: 'auto',
              maxHeight: 150,
            }}
          >
            {SAMPLE_JSON}
          </pre>
          <span className="muted" style={{ fontSize: 11 }}>
            Note: <code>category</code>, <code>topic</code>, and <code>id</code> are auto-filled from your selection above. <code>answer</code> is 0-based (0 = 1st choice).
          </span>
        </div>

        {/* Upload or Paste */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label className="btn btn-outline btn-sm btn-block" style={{ cursor: 'pointer' }}>
            <Upload size={16} /> Choose .JSON File
            <input type="file" accept="application/json" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
          <textarea
            rows={4}
            className="input-field"
            style={{ minHeight: 96, fontSize: 12, fontFamily: 'monospace' }}
            placeholder="Or paste your JSON array here..."
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
          />
        </div>

        {error && (
          <div className="chip chip-wrong" style={{ borderRadius: 10, padding: '8px 12px', fontSize: 12 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1.4 }}
            disabled={busy}
            onClick={() => void handleSubmit()}
          >
            {busy ? 'Saving...' : `Store in ${catMeta.shortName}`}
          </button>
        </div>
      </div>
    </div>
  );
};
