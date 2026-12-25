import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Info,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { AnalysisResult } from '../engine/analyzer';
import { SYNTHETIC_SPECIMENS } from '../data/education';
import { ScoreGauge, getStrengthColor } from '../components/ScoreGauge';
import { NavSection } from './OverviewView';

interface AnalyzerViewProps {
  password: string;
  onPasswordChange: (val: string) => void;
  analysis: AnalysisResult;
  onNavigate: (section: NavSection) => void;
  onOpenReport: () => void;
  onClear: () => void;
}

export function AnalyzerView({
  password,
  onPasswordChange,
  analysis,
  onNavigate,
  onOpenReport,
  onClear,
}: AnalyzerViewProps) {
  const [reveal, setReveal] = useState(false);
  const hasInput = password.length > 0;
  const barColor = getStrengthColor(analysis.score, hasInput);

  return (
    <div className="view-frame">
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={14} aria-hidden="true" /> Suite 01 // Local Examination Desk
          </div>
          <h1 id="main-heading" tabIndex={-1} className="section-title">
            Password Analyzer
          </h1>
          <p className="section-subtitle">
            Enter a password or choose a synthetic specimen to receive a real-time forensic assessment.
            Scoring penalizes predictability, dictionary words, walks, and formulas — not just missing symbols.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('xray')}>
            <ScanLine size={15} aria-hidden="true" /> Inspect in X-Ray
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenReport}>
            <FileText size={15} aria-hidden="true" /> Security Report
          </button>
        </div>
      </div>

      {/* Main Analyzer Input + Score Gauge */}
      <div className="grid-analyzer">
        <section className="panel panel-accent reticle" aria-label="Password input and composition telemetry">
          <label htmlFor="specimen-password-input" className="field-label">
            Specimen Input (Processed 100% locally in browser memory)
          </label>
          <div className="password-input-wrap">
            <input
              id="specimen-password-input"
              type={reveal ? 'text' : 'password'}
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Enter a password to dissect or pick a synthetic example below..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-describedby="analyzer-privacy-hint"
              className="lab-input lab-input-with-actions"
            />
            <div className="input-actions">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setReveal((v) => !v)}
                aria-label={reveal ? 'Hide password characters' : 'Show password characters'}
                aria-pressed={reveal}
              >
                {reveal ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={onClear}
                disabled={!hasInput}
                aria-label="Clear specimen from memory"
                style={{ opacity: hasInput ? 1 : 0.4 }}
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
          <p id="analyzer-privacy-hint" className="field-hint">
            <ShieldCheck size={14} style={{ color: 'var(--green)', flexShrink: 0 }} aria-hidden="true" />
            Never transmitted, stored, logged, or placed inside downloaded reports.
          </p>

          {/* Strength Bar */}
          <div className="strength-meter" aria-live="polite">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>
                Dynamic Unpredictability Meter
              </span>
              <span className="mono" style={{ color: barColor, fontWeight: 700 }}>
                {hasInput ? `${analysis.score}/100 — ${analysis.classification}` : 'Awaiting input'}
              </span>
            </div>
            <div className="strength-track" role="progressbar" aria-valuenow={hasInput ? analysis.score : 0} aria-valuemin={0} aria-valuemax={100} aria-label="Password strength score">
              <div
                className="strength-fill"
                style={{
                  width: `${hasInput ? analysis.score : 0}%`,
                  backgroundColor: barColor,
                  boxShadow: hasInput ? `0 0 12px ${barColor}77` : 'none',
                }}
              />
            </div>
          </div>

          {/* Synthetic Sample Buttons */}
          <div style={{ marginBlockStart: '1.15rem' }}>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBlockEnd: '0.45rem' }}>
              Load synthetic test specimen:
            </span>
            <div className="chip-row">
              {SYNTHETIC_SPECIMENS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={password === s.value}
                  onClick={() => onPasswordChange(s.value)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Key Telemetry Readout */}
          <div className="grid-4" style={{ marginBlockStart: '1.25rem' }}>
            <div className="metric-card">
              <span className="metric-label">Length</span>
              <span className="metric-value">{analysis.length}</span>
              <span className="metric-note">{analysis.length >= 16 ? 'Strong margin' : 'Target 16+'}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Diversity</span>
              <span className="metric-value">{hasInput ? `${Math.round(analysis.composition.diversityRatio * 100)}%` : '--'}</span>
              <span className="metric-note">{analysis.composition.uniqueCount} unique chars</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Effective Bits</span>
              <span className="metric-value" style={{ color: barColor }}>{hasInput ? analysis.effectiveEntropyBits : '--'}</span>
              <span className="metric-note">Pattern-adjusted</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Pool Bound</span>
              <span className="metric-value">{hasInput ? analysis.rawEntropyBits : '--'}</span>
              <span className="metric-note">~{analysis.composition.poolSize}-char alphabet</span>
            </div>
          </div>
        </section>

        {/* Radial Strength Score Gauge Panel */}
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', minBlockSize: '100%' }}>
          <div className="panel-heading" style={{ width: '100%', marginBlockEnd: 0 }}>
            <h2 className="panel-title">Composite Index</h2>
            <span className="panel-kicker mono">{analysis.specimenCode}</span>
          </div>
          <ScoreGauge
            score={analysis.score}
            classification={analysis.classification}
            hasInput={hasInput}
            size={194}
          />
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '30ch' }}>
            {hasInput
              ? analysis.findings.length > 0
                ? `${analysis.findings.length} forensic alert${analysis.findings.length > 1 ? 's' : ''} reduced effective entropy from ${analysis.rawEntropyBits} to ${analysis.effectiveEntropyBits} bits.`
                : 'No common pattern penalties applied. Strength tracks length and diversity.'
              : 'Enter a specimen or select a synthetic example to generate its composite forensic score.'}
          </p>
        </section>
      </div>

      {/* Criteria Checks + Weaknesses Detected */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">Individual Criteria Checks</h2>
            <span className="panel-kicker">6 CHECKS</span>
          </div>
          <ul className="criteria-list">
            {analysis.criteria.map((c) => {
              const Icon = c.status === 'pass' ? CheckCircle2 : c.status === 'warn' ? AlertTriangle : XCircle;
              const color = c.status === 'pass' ? 'var(--green)' : c.status === 'warn' ? 'var(--amber)' : 'var(--coral)';
              return (
                <li key={c.id} className="criteria-item">
                  <div className="criteria-left">
                    <Icon size={18} style={{ color, flexShrink: 0, marginBlockStart: '0.1rem' }} aria-hidden="true" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.label}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.note}</div>
                    </div>
                  </div>
                  <span className={`badge ${c.status === 'pass' ? 'badge-green' : c.status === 'warn' ? 'badge-amber' : 'badge-coral'}`}>
                    {c.value}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">
              <ShieldAlert size={17} style={{ color: analysis.findings.length > 0 ? 'var(--coral)' : 'var(--green)' }} aria-hidden="true" />
              Weaknesses Detected
            </h2>
            <span className="panel-kicker">{analysis.findings.length} FOUND</span>
          </div>
          {!hasInput ? (
            <div style={{ padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px dashed var(--border-strong)', color: 'var(--text-muted)', fontSize: '0.86rem', textAlign: 'center' }}>
              Awaiting specimen input to run pattern, dictionary, repetition, and sequence detectors.
            </div>
          ) : analysis.findings.length === 0 ? (
            <div className="finding-card finding-good">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 650, color: 'var(--green)' }}>
                <CheckCircle2 size={16} aria-hidden="true" /> No Predictable Weaknesses Flagged
              </div>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                This specimen passed local checks for common passwords, dictionary words, leetspeak swaps, sequences, keyboard walks, and repeated segments.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.6rem', maxBlockSize: '360px', overflowY: 'auto', paddingInlineEnd: '0.2rem' }}>
              {analysis.findings.map((f) => (
                <div key={f.id} className={`finding-card finding-${f.severity}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.87rem' }}>{f.title}</strong>
                    <span className={`badge ${f.severity === 'high' ? 'badge-coral' : f.severity === 'medium' ? 'badge-amber' : 'badge-cyan'}`}>
                      {f.severity} · -{Math.round(f.entropyPenalty)}b
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{f.detail}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Actionable Suggestions + Strengths */}
      <div className="grid-2">
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">
              <Sparkles size={17} style={{ color: 'var(--teal)' }} aria-hidden="true" />
              Actionable Recommendations
            </h2>
            <span className="panel-kicker">REMEDIATION</span>
          </div>
          <ul style={{ margin: 0, paddingInlineStart: '1.2rem', display: 'grid', gap: '0.55rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            {analysis.suggestions.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">
              <Info size={17} style={{ color: 'var(--cyan)' }} aria-hidden="true" />
              Defensive Characteristics Observed
            </h2>
            <span className="panel-kicker">STRENGTHS</span>
          </div>
          {analysis.strengths.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Add length (16+ characters), distinct character classes, or unrelated passphrase words to establish measurable defensive strengths.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              {analysis.strengths.map((st) => (
                <div key={st.id} className="finding-card finding-good" style={{ padding: '0.7rem 0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.85rem' }}>{st.title}</strong>
                    <span className="badge badge-green">{st.impact}</span>
                  </div>
                  <p style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>{st.description}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
