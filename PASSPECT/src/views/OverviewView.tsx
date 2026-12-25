import {
  Activity,
  ArrowRight,
  Brain,
  FlaskConical,
  Lock,
  ScanLine,
  SearchCheck,
  ShieldCheck,
  Swords,
  BookOpenCheck,
  FileText,
  WifiOff,
  DatabaseZap,
} from 'lucide-react';
import { AnalysisResult } from '../engine/analyzer';
import { SYNTHETIC_SPECIMENS } from '../data/education';
import { getStrengthBadgeClass } from '../components/ScoreGauge';

export type NavSection =
  | 'overview'
  | 'analyzer'
  | 'xray'
  | 'simulator'
  | 'lab'
  | 'psychology'
  | 'guidelines';

interface OverviewViewProps {
  analysis: AnalysisResult;
  onNavigate: (section: NavSection) => void;
  onLoadSpecimen: (value: string, label: string) => void;
  onOpenReport: () => void;
}

const MODULES: Array<{
  id: NavSection;
  label: string;
  tag: string;
  description: string;
  icon: typeof Activity;
}> = [
  {
    id: 'analyzer',
    label: 'Password Analyzer',
    tag: 'CORE LAB',
    description: 'Immediate 0–100 strength score reflecting real predictability, entropy penalties, and actionable fixes.',
    icon: SearchCheck,
  },
  {
    id: 'xray',
    label: 'Password X-Ray',
    tag: 'FORENSICS',
    description: 'Character-by-character dissection highlighting sequences, walks, repeats, dictionary roots, and class distribution.',
    icon: ScanLine,
  },
  {
    id: 'simulator',
    label: 'Attack Simulator',
    tag: 'SIMULATION',
    description: 'Educational brute-force, dictionary, and pattern-based guessing demonstrations using synthetic examples.',
    icon: Swords,
  },
  {
    id: 'lab',
    label: 'Experiment Lab',
    tag: 'SANDBOX',
    description: 'Modify weak synthetic passwords step-by-step with before/after scoring plus CSPRNG and passphrase generators.',
    icon: FlaskConical,
  },
  {
    id: 'psychology',
    label: 'Psychology Corner',
    tag: 'AWARENESS',
    description: 'Understand the human habits, cognitive shortcuts, and commonly observed passwords attackers exploit first.',
    icon: Brain,
  },
  {
    id: 'guidelines',
    label: 'Security Guidelines',
    tag: 'DEFENCE',
    description: 'Actionable best practices, Weak vs Strong comparisons, and an interactive password-building guide.',
    icon: BookOpenCheck,
  },
];

export function OverviewView({
  analysis,
  onNavigate,
  onLoadSpecimen,
  onOpenReport,
}: OverviewViewProps) {
  const hasSpecimen = analysis.length > 0;

  return (
    <div className="view-frame">
      {/* Hero Banner */}
      <section className="hero-panel">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">
              <Activity size={14} aria-hidden="true" />
              Digital Password Forensics Laboratory
            </div>
            <h1 id="main-heading" tabIndex={-1} className="hero-title">
              Dissect. Detect. <span className="accent">Defend.</span>
            </h1>
            <p className="hero-copy">
              PASSPECT doesn&apos;t just tell you whether a password is strong. It examines what lies
              beneath the surface, uncovers predictable human patterns, demonstrates how automated
              attacks exploit them, and teaches you to build lasting digital resilience.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('analyzer')}
              >
                <SearchCheck size={17} aria-hidden="true" />
                Open Password Analyzer
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onNavigate('xray')}
              >
                <ScanLine size={17} aria-hidden="true" />
                Enter X-Ray Chamber
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onOpenReport}
              >
                <FileText size={16} aria-hidden="true" />
                View Report
              </button>
            </div>
          </div>

          {/* Forensic Fingerprint / Live Telemetry Widget */}
          <div className="hero-visual">
            <svg
              width="148"
              height="148"
              viewBox="0 0 160 160"
              fill="none"
              aria-hidden="true"
              style={{ marginBlockEnd: '0.6rem' }}
            >
              <circle cx="80" cy="80" r="72" stroke="rgba(45,212,191,0.18)" strokeWidth="1" strokeDasharray="4 6" />
              <circle cx="80" cy="80" r="58" stroke="rgba(56,189,248,0.22)" strokeWidth="1" />
              <circle cx="80" cy="80" r="44" stroke="rgba(45,212,191,0.34)" strokeWidth="1.2" strokeDasharray="14 6" />
              {/* Stylized forensic ridge arcs */}
              <path d="M52 74C52 58 64 46 80 46C96 46 108 58 108 74C108 92 98 108 86 114" stroke="#2dd4bf" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.85" />
              <path d="M60 76C60 64 69 54 80 54C91 54 100 64 100 76C100 90 92 103 82 108" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.8" />
              <path d="M68 78C68 70 73.5 63 80 63C86.5 63 92 70 92 78C92 88 86 96 78 100" stroke="#2dd4bf" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M76 78C76 75 78 72 80 72C82 72 84 75 84 78C84 84 81 89 75 92" stroke="#5eead4" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="26" y1="80" x2="134" y2="80" stroke="rgba(45,212,191,0.35)" strokeWidth="1" strokeDasharray="3 4" />
              <line x1="80" y1="26" x2="80" y2="134" stroke="rgba(45,212,191,0.35)" strokeWidth="1" strokeDasharray="3 4" />
            </svg>
            <div style={{ textAlign: 'center', width: '100%' }}>
              <div className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: 'var(--teal)' }}>
                {hasSpecimen ? analysis.specimenCode : 'LAB-READY // STANDBY'}
              </div>
              <div style={{ marginBlockStart: '0.35rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {hasSpecimen ? (
                  <>
                    Current Score: <strong className="mono" style={{ color: 'var(--text-primary)' }}>{analysis.score}/100</strong>{' '}
                    <span className={`badge ${getStrengthBadgeClass(analysis.classification, true)}`} style={{ marginInlineStart: '0.3rem' }}>
                      {analysis.classification}
                    </span>
                  </>
                ) : (
                  'Load a synthetic specimen below or enter your own in the Analyzer.'
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Verification Strip */}
      <section className="grid-3" aria-label="Privacy architecture guarantees">
        <div className="panel panel-tight" style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
          <div className="module-icon-box" style={{ background: 'var(--green-soft)', borderColor: 'rgba(52,211,153,0.3)', color: 'var(--green)', flexShrink: 0 }}>
            <WifiOff size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 style={{ fontSize: '0.92rem' }}>Zero Network Transmission</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBlockStart: '0.2rem' }}>
              Enforced by a strict <code className="mono">connect-src &apos;none&apos;</code> Content Security Policy. Nothing leaves your browser.
            </p>
          </div>
        </div>
        <div className="panel panel-tight" style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
          <div className="module-icon-box" style={{ flexShrink: 0 }}>
            <DatabaseZap size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 style={{ fontSize: '0.92rem' }}>Volatile In-Memory Only</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBlockStart: '0.2rem' }}>
              Zero accounts, zero databases, zero localStorage, zero logs. Closing or clearing erases the specimen instantly.
            </p>
          </div>
        </div>
        <div className="panel panel-tight" style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
          <div className="module-icon-box" style={{ background: 'var(--cyan-soft)', borderColor: 'rgba(56,189,248,0.3)', color: 'var(--cyan)', flexShrink: 0 }}>
            <Lock size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 style={{ fontSize: '0.92rem' }}>Redacted Reporting</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBlockStart: '0.2rem' }}>
              Downloaded reports contain structural metrics and advice only — entered passwords are never exported.
            </p>
          </div>
        </div>
      </section>

      {/* Three-Stage Forensic Method */}
      <section className="panel">
        <div className="panel-heading">
          <h2 className="panel-title">The PASSPECT Examination Protocol</h2>
          <span className="panel-kicker">METHOD // 3-STAGE</span>
        </div>
        <div className="grid-3">
          <div className="metric-card" style={{ padding: '1.1rem' }}>
            <span className="badge badge-teal" style={{ alignSelf: 'flex-start' }}>01 · Dissect</span>
            <h3 style={{ fontSize: '1.02rem', marginBlockStart: '0.4rem' }}>Examine Structure</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Break every specimen into uppercase, lowercase, digits, symbols, uniqueness ratios, and theoretical vs effective entropy.
            </p>
          </div>
          <div className="metric-card" style={{ padding: '1.1rem' }}>
            <span className="badge badge-amber" style={{ alignSelf: 'flex-start' }}>02 · Detect</span>
            <h3 style={{ fontSize: '1.02rem', marginBlockStart: '0.4rem' }}>Expose Vulnerabilities</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Spot dictionary words, leetspeak swaps, keyboard walks, sequences, dates, and policy-driven suffix formulas.
            </p>
          </div>
          <div className="metric-card" style={{ padding: '1.1rem' }}>
            <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>03 · Defend</span>
            <h3 style={{ fontSize: '1.02rem', marginBlockStart: '0.4rem' }}>Build Stronger Habits</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Simulate attack concepts, practice in the sandbox, learn the psychology of weak habits, and apply 16+ char best practices.
            </p>
          </div>
        </div>
      </section>

      {/* Quick Synthetic Specimen Launcher */}
      <section className="panel reticle">
        <div className="panel-heading">
          <h2 className="panel-title">Quick-Load Synthetic Forensic Specimens</h2>
          <span className="panel-kicker">SAFE DEMO DATA</span>
        </div>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBlockEnd: '0.85rem' }}>
          Prefer not to type a real password? Select a synthetic specimen to inspect immediately inside the Analyzer and X-Ray chamber:
        </p>
        <div className="chip-row">
          {SYNTHETIC_SPECIMENS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="btn btn-sm"
              onClick={() => onLoadSpecimen(s.value, s.label)}
            >
              <ShieldCheck size={14} style={{ color: 'var(--teal)' }} aria-hidden="true" />
              <span>{s.label}</span>
              <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                ({s.note})
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* All Modules Grid */}
      <section aria-labelledby="modules-heading">
        <div className="section-header" style={{ marginBlockEnd: '0.9rem' }}>
          <div>
            <div className="eyebrow">Facility Directory</div>
            <h2 id="modules-heading" style={{ fontSize: '1.35rem' }}>Interactive Examination Suites</h2>
          </div>
        </div>
        <div className="grid-auto-cards">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                className="module-card"
                onClick={() => onNavigate(mod.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div className="module-icon-box">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <span className="badge badge-muted">{mod.tag}</span>
                </div>
                <h3 style={{ fontSize: '1.05rem', marginBlockStart: '0.2rem' }}>{mod.label}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {mod.description}
                </p>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--teal)', marginBlockStart: '0.25rem' }}>
                  Enter module <ArrowRight size={14} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
