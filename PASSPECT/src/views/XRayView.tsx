import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AnalysisResult, CharClass, CharToken } from '../engine/analyzer';
import { SYNTHETIC_SPECIMENS } from '../data/education';

interface XRayViewProps {
  password: string;
  onPasswordChange: (val: string) => void;
  analysis: AnalysisResult;
}

const CLASS_META: Record<CharClass, { label: string; short: string; color: string }> = {
  upper: { label: 'Uppercase', short: 'UPP', color: '#38bdf8' },
  lower: { label: 'Lowercase', short: 'LOW', color: '#2dd4bf' },
  digit: { label: 'Digits', short: 'NUM', color: '#fbbf24' },
  symbol: { label: 'Symbols', short: 'SYM', color: '#a78bfa' },
  space: { label: 'Spaces', short: 'SPC', color: '#94a3b8' },
  other: { label: 'Other/Unicode', short: 'UNI', color: '#34d399' },
};

const FLAG_LABELS: Record<string, string> = {
  'common-password': 'Common Password',
  dictionary: 'Dictionary Word',
  leetspeak: 'Leetspeak Sub',
  sequence: 'Sequence Run',
  'keyboard-walk': 'Keyboard Walk',
  repetition: 'Repeated Char',
  'repeat-segment': 'Repeat Cycle',
  'date-year': 'Year / Date',
  'predictable-structure': 'Formula Mask',
  'short-length': 'Short Length',
  'low-diversity': 'Low Diversity',
};

export function XRayView({ password, onPasswordChange, analysis }: XRayViewProps) {
  const [revealGlyphs, setRevealGlyphs] = useState(true);
  const [scanActive, setScanActive] = useState(true);
  const [selectedToken, setSelectedToken] = useState<CharToken | null>(null);

  const hasInput = password.length > 0;
  const total = Math.max(1, analysis.length);

  const segments = [
    { key: 'upper' as CharClass, count: analysis.composition.upper },
    { key: 'lower' as CharClass, count: analysis.composition.lower },
    { key: 'digit' as CharClass, count: analysis.composition.digit },
    { key: 'symbol' as CharClass, count: analysis.composition.symbol },
    { key: 'space' as CharClass, count: analysis.composition.space },
    { key: 'other' as CharClass, count: analysis.composition.other },
  ];

  // SVG Donut chart segments
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;
  const donutSlices = segments
    .filter((s) => s.count > 0)
    .map((s) => {
      const frac = s.count / total;
      const len = frac * circumference;
      const slice = { ...s, len, offset: runningOffset };
      runningOffset += len;
      return slice;
    });

  const activeToken =
    selectedToken && analysis.tokens[selectedToken.index]
      ? analysis.tokens[selectedToken.index]
      : analysis.tokens[0] ?? null;

  const entropyRatio =
    analysis.rawEntropyBits > 0
      ? Math.round((analysis.effectiveEntropyBits / analysis.rawEntropyBits) * 100)
      : 0;

  return (
    <div className="view-frame">
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <ScanLine size={14} aria-hidden="true" /> Suite 02 // Digital Forensic Examination Room
          </div>
          <h1 id="main-heading" tabIndex={-1} className="section-title">
            Password X-Ray
          </h1>
          <p className="section-subtitle">
            Inspect the specimen character by character. Weak sequences, keyboard walks, repeats, and
            dictionary roots are flagged in coral alongside healthy defensive composition.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            aria-pressed={scanActive}
            onClick={() => setScanActive((v) => !v)}
          >
            <ScanLine size={15} aria-hidden="true" />
            {scanActive ? 'Scanner: On' : 'Scanner: Off'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            aria-pressed={revealGlyphs}
            onClick={() => setRevealGlyphs((v) => !v)}
          >
            {revealGlyphs ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
            {revealGlyphs ? 'Mask Glyphs' : 'Reveal Glyphs'}
          </button>
        </div>
      </div>

      {/* Specimen Examination Chamber */}
      <section className="panel panel-accent">
        <div className="panel-heading">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <h2 className="panel-title">Specimen Plate</h2>
            <span className="specimen-tag">{analysis.specimenCode}</span>
          </div>
          <span className="panel-kicker">
            {hasInput ? `${analysis.length} POSITIONS MAPPED` : 'STAGE EMPTY'}
          </span>
        </div>

        <div className="xray-chamber">
          {scanActive && hasInput && <div className="xray-scanline" aria-hidden="true" />}
          {!hasInput ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem', position: 'relative', zIndex: 1 }}>
              <p style={{ color: 'var(--text-secondary)', marginBlockEnd: '0.9rem' }}>
                No active specimen on the X-Ray plate. Load a synthetic specimen to dissect it immediately:
              </p>
              <div className="chip-row" style={{ justifyContent: 'center' }}>
                {SYNTHETIC_SPECIMENS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      onPasswordChange(s.value);
                      setSelectedToken(null);
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="token-strip" role="list" aria-label="Character-by-character forensic tokens">
              {analysis.tokens.map((tok) => {
                const isSelected = activeToken?.index === tok.index;
                return (
                  <button
                    key={tok.index}
                    type="button"
                    role="listitem"
                    className={`char-cell cls-${tok.charClass} ${tok.isWeak ? 'is-weak' : ''}`}
                    onClick={() => setSelectedToken(tok)}
                    style={{
                      cursor: 'pointer',
                      outline: isSelected ? '2px solid var(--teal)' : undefined,
                      outlineOffset: isSelected ? '1px' : undefined,
                    }}
                    aria-label={`Position ${tok.index + 1}: ${CLASS_META[tok.charClass].label}${tok.isWeak ? ', flagged pattern' : ', clean'}`}
                  >
                    <span className="char-cell-idx">{String(tok.index + 1).padStart(2, '0')}</span>
                    <span className="char-cell-glyph">
                      {revealGlyphs ? (tok.char === ' ' ? '␣' : tok.char) : '•'}
                    </span>
                    <span className="char-cell-meta">{CLASS_META[tok.charClass].short}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Legend + Selected Token Inspector */}
        {hasInput && (
          <div style={{ marginBlockStart: '1rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.85rem', alignItems: 'center' }}>
            <div className="chip-row" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              {segments.filter((s) => s.key !== 'other').map((s) => (
                <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
                  <span style={{ inlineSize: 10, blockSize: 10, borderRadius: 2, background: CLASS_META[s.key].color, display: 'inline-block' }} />
                  {CLASS_META[s.key].label}
                </span>
              ))}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
                <span style={{ inlineSize: 10, blockSize: 10, borderRadius: 2, background: 'var(--coral)', display: 'inline-block' }} />
                Flagged Pattern
              </span>
            </div>

            {activeToken && (
              <div
                style={{
                  display: 'inline-flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--radius-xs)',
                  background: 'rgba(8, 16, 28, 0.85)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.78rem',
                }}
              >
                <span className="mono" style={{ color: 'var(--teal)' }}>POS #{activeToken.index + 1}</span>
                <span>{CLASS_META[activeToken.charClass].label}</span>
                {activeToken.flags.length > 0 ? (
                  activeToken.flags.map((fl) => (
                    <span key={fl} className="badge badge-coral">
                      {FLAG_LABELS[fl] ?? fl}
                    </span>
                  ))
                ) : (
                  <span className="badge badge-green">Clean Token</span>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Composition Chart + Entropy Dissection */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">Character Class Distribution</h2>
            <span className="panel-kicker">COMPOSITION</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
            <svg width="144" height="144" viewBox="0 0 144 144" role="img" aria-label="Donut chart showing password character class distribution">
              <circle cx="72" cy="72" r={radius} fill="none" stroke="rgba(148,180,204,0.12)" strokeWidth="16" />
              {donutSlices.map((sl) => (
                <circle
                  key={sl.key}
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke={CLASS_META[sl.key].color}
                  strokeWidth="16"
                  strokeDasharray={`${sl.len} ${circumference}`}
                  strokeDashoffset={-sl.offset}
                  transform="rotate(-90 72 72)"
                />
              ))}
              <text x="72" y="68" textAnchor="middle" fill="#edf5fa" fontSize="22" fontWeight="700" fontFamily="var(--font-mono)">
                {analysis.composition.uniqueCount}
              </text>
              <text x="72" y="86" textAnchor="middle" fill="#7f97ae" fontSize="10" fontFamily="var(--font-mono)">
                UNIQUE
              </text>
            </svg>

            <div style={{ flex: 1, minInlineSize: '200px', display: 'grid', gap: '0.62rem' }}>
              {segments.filter((s) => s.key !== 'other' || s.count > 0).map((s) => {
                const pct = hasInput ? Math.round((s.count / total) * 100) : 0;
                return (
                  <div key={s.key} className="comp-row">
                    <span style={{ color: 'var(--text-secondary)' }}>{CLASS_META[s.key].label}</span>
                    <div className="comp-track">
                      <div className="comp-fill" style={{ width: `${pct}%`, backgroundColor: CLASS_META[s.key].color }} />
                    </div>
                    <span className="mono" style={{ textAlign: 'end', fontSize: '0.78rem', color: 'var(--text-primary)' }}>
                      {s.count} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">Entropy Integrity Analysis</h2>
            <span className="panel-kicker">BITS // SHANNON &amp; EFFECTIVE</span>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBlockEnd: '1rem' }}>
            Raw pool entropy assumes every character was picked completely at random. Effective forensic
            entropy strips away predictability from dictionary words, walks, repeats, and templates.
          </p>
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBlockEnd: '0.3rem' }}>
                <span>Theoretical Pool Bound</span>
                <span className="mono" style={{ color: 'var(--cyan)' }}>{analysis.rawEntropyBits} bits</span>
              </div>
              <div className="comp-track" style={{ blockSize: 12 }}>
                <div className="comp-fill" style={{ width: `${Math.min(100, (analysis.rawEntropyBits / 128) * 100)}%`, background: 'var(--cyan)' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBlockEnd: '0.3rem' }}>
                <span>Shannon Frequency Entropy</span>
                <span className="mono" style={{ color: 'var(--teal)' }}>{analysis.shannonEntropyBits} bits</span>
              </div>
              <div className="comp-track" style={{ blockSize: 12 }}>
                <div className="comp-fill" style={{ width: `${Math.min(100, (analysis.shannonEntropyBits / 128) * 100)}%`, background: 'var(--teal)' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBlockEnd: '0.3rem' }}>
                <span>Effective Forensic Entropy</span>
                <span className="mono" style={{ color: entropyRatio >= 75 ? 'var(--green)' : entropyRatio >= 45 ? 'var(--amber)' : 'var(--coral)', fontWeight: 700 }}>
                  {analysis.effectiveEntropyBits} bits
                </span>
              </div>
              <div className="comp-track" style={{ blockSize: 12 }}>
                <div
                  className="comp-fill"
                  style={{
                    width: `${Math.min(100, (analysis.effectiveEntropyBits / 128) * 100)}%`,
                    background: entropyRatio >= 75 ? 'var(--green)' : entropyRatio >= 45 ? 'var(--amber)' : 'var(--coral)',
                  }}
                />
              </div>
            </div>
          </div>

          <div
            style={{
              marginBlockStart: '1rem',
              padding: '0.7rem 0.9rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(8, 16, 28, 0.72)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}
          >
            <span>Entropy Retention Ratio</span>
            <strong className="mono" style={{ color: 'var(--text-primary)' }}>
              {hasInput ? `${entropyRatio}% of theoretical max` : '--'}
            </strong>
          </div>
        </section>
      </div>

      {/* Vulnerabilities vs Protective Characteristics */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">
              <AlertTriangle size={17} style={{ color: 'var(--coral)' }} aria-hidden="true" />
              Detected Pattern Vulnerabilities
            </h2>
            <span className="panel-kicker">RISK SIGNALS</span>
          </div>
          {!hasInput ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Load a specimen to map pattern weaknesses.</p>
          ) : analysis.findings.length === 0 ? (
            <div className="finding-card finding-good">
              <strong style={{ color: 'var(--green)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={15} aria-hidden="true" /> Clean Examination Plate
              </strong>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Zero sequences, walks, repeated clusters, or common dictionary vulnerabilities surfaced.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              {analysis.findings.map((f) => (
                <div key={f.id} className={`finding-card finding-${f.severity}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.86rem' }}>{f.title}</strong>
                    <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Pos {f.start + 1}–{f.end}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{f.safeDescription}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">
              <Sparkles size={17} style={{ color: 'var(--green)' }} aria-hidden="true" />
              Security-Enhancing Traits
            </h2>
            <span className="panel-kicker">DEFENCE SIGNALS</span>
          </div>
          {!hasInput ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Load a specimen to highlight defensive traits.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              {analysis.strengths.length > 0 ? (
                analysis.strengths.map((s) => (
                  <div key={s.id} className="finding-card finding-good">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.86rem' }}>{s.title}</strong>
                      <span className="badge badge-green">{s.impact}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{s.description}</p>
                  </div>
                ))
              ) : (
                <div className="finding-card finding-medium">
                  <strong style={{ fontSize: '0.85rem' }}>Limited Defensive Margin</strong>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Try extending length to 16+ characters with varied classes or multiple unrelated words.
                  </p>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-muted)', marginBlockStart: '0.3rem' }}>
                <ShieldCheck size={14} style={{ color: 'var(--teal)' }} aria-hidden="true" />
                Pattern Coverage: <strong className="mono">{Math.round(analysis.patternCoverageRatio * 100)}%</strong> of characters flagged
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
