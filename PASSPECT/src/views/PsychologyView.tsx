import { useState } from 'react';
import { AlertCircle, Brain, Lightbulb, ShieldCheck } from 'lucide-react';
import { COMMON_PASSWORD_CASES, PSYCHOLOGICAL_HABITS } from '../data/education';

export function PsychologyView() {
  const [selected, setSelected] = useState(COMMON_PASSWORD_CASES[0]);

  return (
    <div className="view-frame">
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <Brain size={14} aria-hidden="true" /> Suite 05 // Human Factors &amp; Behaviour
          </div>
          <h1 id="main-heading" tabIndex={-1} className="section-title">
            Psychology Corner
          </h1>
          <p className="section-subtitle">
            Understanding why well-meaning, intelligent people still pick predictable passwords is the fastest
            way to replace fragile habits with effortless protection.
          </p>
        </div>
      </div>

      {/* Required Opening Quote */}
      <blockquote className="quote-banner" style={{ margin: 0 }}>
        &ldquo;The weakest link in password security isn&apos;t always technology. Sometimes, it&apos;s human behaviour.&rdquo;
      </blockquote>

      {/* Commonly Observed Passwords Interactive Museum */}
      <section className="panel">
        <div className="panel-heading">
          <h2 className="panel-title">Widely Observed Weak Passwords</h2>
          <span className="panel-kicker">ILLUSTRATIVE CASE ARCHIVE</span>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBlockEnd: '1rem' }}>
          The examples below are widely observed across public breach corpora and annual password hygiene
          studies (e.g., SecLists / SplashData / NordPass annual reports, 2020–2025). They are shown as
          recurring behavioral examples rather than a definitive current global ranking. Select any specimen
          to inspect the psychology behind it:
        </p>

        <div className="chip-row" style={{ marginBlockEnd: '1.15rem' }} role="tablist" aria-label="Common password case studies">
          {COMMON_PASSWORD_CASES.map((item) => {
            const active = selected.specimen === item.specimen;
            return (
              <button
                key={item.specimen}
                type="button"
                role="tab"
                aria-selected={active}
                className="btn btn-sm"
                style={{
                  borderColor: active ? 'var(--teal)' : undefined,
                  background: active ? 'var(--teal-soft)' : undefined,
                  color: active ? 'var(--teal)' : undefined,
                }}
                onClick={() => setSelected(item)}
              >
                <span className="mono">{item.specimen}</span>
              </button>
            );
          })}
        </div>

        <div className="panel panel-tight" style={{ background: 'rgba(7, 15, 25, 0.85)', borderColor: 'var(--border-accent)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBlockEnd: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <code className="mono" style={{ fontSize: '1.35rem', fontWeight: 750, color: 'var(--text-primary)' }}>
                {selected.specimen}
              </code>
              <span className="badge badge-amber">{selected.category}</span>
            </div>
            <span className="badge badge-coral">{selected.riskTag}</span>
          </div>

          <div className="grid-2" style={{ gap: '0.9rem' }}>
            <div className="metric-card">
              <span className="metric-label">Why People Choose It</span>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{selected.whyChosen}</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">What Makes It Predictable</span>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{selected.predictability}</p>
            </div>
            <div className="metric-card">
              <span className="metric-label" style={{ color: 'var(--coral)' }}>Why Attackers Try It First</span>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{selected.attackerLogic}</p>
            </div>
            <div className="metric-card" style={{ borderColor: 'rgba(52, 211, 153, 0.28)' }}>
              <span className="metric-label" style={{ color: 'var(--green)' }}>Safer Alternative Structure</span>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{selected.saferAlternative}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Common Psychological Habits */}
      <section aria-labelledby="habits-heading">
        <div className="section-header" style={{ marginBlockEnd: '0.9rem' }}>
          <div>
            <div className="eyebrow">Cognitive Patterns</div>
            <h2 id="habits-heading" style={{ fontSize: '1.32rem' }}>Why Familiar Habits Become Vulnerabilities</h2>
          </div>
        </div>
        <div className="grid-auto-cards">
          {PSYCHOLOGICAL_HABITS.map((habit) => (
            <article key={habit.id} className="panel panel-tight" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--teal)' }}>
                <Lightbulb size={16} aria-hidden="true" />
                <h3 style={{ fontSize: '0.98rem' }}>{habit.title}</h3>
              </div>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>The habit:</strong> {habit.mechanism}
              </p>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--amber)' }}>The catch:</strong> {habit.reality}
              </p>
              <div
                style={{
                  marginBlockStart: 'auto',
                  paddingTop: '0.5rem',
                  borderBlockStart: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.4rem',
                  fontSize: '0.8rem',
                  color: '#a7f3d0',
                }}
              >
                <ShieldCheck size={15} style={{ flexShrink: 0, marginBlockStart: '0.1rem' }} aria-hidden="true" />
                <span>{habit.mitigation}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Dedicated Awareness Message */}
      <div className="quote-banner quote-banner-amber" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
        <AlertCircle size={24} style={{ color: 'var(--amber)', flexShrink: 0, marginBlockStart: '0.1rem' }} aria-hidden="true" />
        <div>
          <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--amber)', marginBlockEnd: '0.25rem' }}>
            Core Awareness Principle
          </div>
          <p style={{ margin: 0 }}>
            &ldquo;If your password is easy to remember because millions of people use the same pattern,
            it&apos;s probably easy to guess too.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
