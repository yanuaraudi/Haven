import React, { useEffect, useState } from 'react';
import { generatePronounceablePassword, generateRandomPassword } from '../../utils/password';

interface GeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onCopyText: (value: string, label: string) => void;
}

export const GeneratorModal: React.FC<GeneratorModalProps> = ({
  open,
  onClose,
  onCopyText,
}) => {
  const [mode, setMode] = useState<'random' | 'pronounceable'>('random');
  const [length, setLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);

  const [syllables, setSyllables] = useState(4);
  const [capitalize, setCapitalize] = useState(true);
  const [pronNumbers, setPronNumbers] = useState(true);
  const [pronSymbol, setPronSymbol] = useState(true);

  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const regenerate = () => {
    if (mode === 'random') {
      setResult(generateRandomPassword(length, useUpper, useLower, useNumbers, useSymbols));
    } else {
      setResult(generatePronounceablePassword(syllables, capitalize, pronNumbers, pronSymbol));
    }
    setCopied(false);
  };

  useEffect(() => {
    if (open) regenerate();
  }, [open, mode, length, useUpper, useLower, useNumbers, useSymbols, syllables, capitalize, pronNumbers, pronSymbol]);

  if (!open) return null;

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="bezel-shell modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="bezel-core modal-core">
          <div className="modal-head">
            <h3>Password Generator</h3>
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="modal-body">
            <div className="gen-mode-toggle" role="group">
              <button
                type="button"
                className={`gen-mode-btn ${mode === 'random' ? 'active' : ''}`}
                onClick={() => setMode('random')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
                    <circle cx="15.5" cy="8.5" r="1.5" fill="currentColor" />
                    <circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" />
                    <circle cx="8.5" cy="15.5" r="1.5" fill="currentColor" />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                  </svg>
                  Random
                </span>
              </button>
              <button
                type="button"
                className={`gen-mode-btn ${mode === 'pronounceable' ? 'active' : ''}`}
                onClick={() => setMode('pronounceable')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  Pronounceable
                </span>
              </button>
            </div>

            <div className="keygen-output-card">
              <span className="keygen-mono-text">{result}</span>
              <button
                type="button"
                className="pill-cta-btn btn-primary-terracotta btn-sm"
                onClick={() => {
                  onCopyText(result, 'Generated password');
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1200);
                }}
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            {mode === 'random' ? (
              <div>
                <div className="field-group">
                  <label className="field-label-text">
                    Length: <span className="highlight-val">{length}</span>
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={64}
                    value={length}
                    onChange={(e) => setLength(Number(e.target.value))}
                  />
                </div>
                <div className="options-grid" style={{ marginTop: 10 }}>
                  <label className="check-pill">
                    <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} />
                    Uppercase A-Z
                  </label>
                  <label className="check-pill">
                    <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} />
                    Lowercase a-z
                  </label>
                  <label className="check-pill">
                    <input type="checkbox" checked={useNumbers} onChange={(e) => setUseNumbers(e.target.checked)} />
                    Numbers 0-9
                  </label>
                  <label className="check-pill">
                    <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} />
                    Symbols !@#$
                  </label>
                </div>
              </div>
            ) : (
              <div>
                <div className="field-group">
                  <label className="field-label-text">
                    Syllables: <span className="highlight-val">{syllables}</span>
                  </label>
                  <input
                    type="range"
                    min={2}
                    max={7}
                    value={syllables}
                    onChange={(e) => setSyllables(Number(e.target.value))}
                  />
                </div>
                <div className="options-grid" style={{ marginTop: 10, marginBottom: 10 }}>
                  <label className="check-pill">
                    <input type="checkbox" checked={capitalize} onChange={(e) => setCapitalize(e.target.checked)} />
                    Capitalize first
                  </label>
                  <label className="check-pill">
                    <input type="checkbox" checked={pronNumbers} onChange={(e) => setPronNumbers(e.target.checked)} />
                    Add numbers
                  </label>
                  <label className="check-pill">
                    <input type="checkbox" checked={pronSymbol} onChange={(e) => setPronSymbol(e.target.checked)} />
                    Add symbol
                  </label>
                </div>
                <div className="gen-pronounce-example">
                  <span className="gen-example-label">Sounds like a real word</span>
                  <span className="gen-example-sub">e.g. Zuvokimel83! · Brophanex7@</span>
                </div>
              </div>
            )}
          </div>

          <div className="modal-foot">
            <button type="button" className="pill-cta-btn btn-secondary-terracotta btn-sm" onClick={regenerate}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Regenerate
            </button>
            <button type="button" className="pill-cta-btn btn-secondary-terracotta" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
