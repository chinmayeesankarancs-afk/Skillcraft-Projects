import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { analyzePassword } from '../engine/analyzer';
import { SECURITY_GUIDELINES, WEAK_VS_STRONG_EXAMPLES } from '../data/education';
import { getStrengthBadgeClass, getStrengthColor } from '../components/ScoreGauge';

const BUILD_STEPS = [
  { id: 's1', label: 'Start with a common word', example: 'garden', note: 'Single short dictionary word — vulnerable immediately.' },
  { id: 's2', label: 'Add a predictable year & "!"', example: 'Garden2024!', note: 'Looks complex to humans, yet matches classic attack masks.' },
  { id: 's3', label: 'Expand to 3 unrelated words', example: 'garden-cobalt-lantern', note: 'Length leaps to 21 chars — dramatically tougher against brute force.' },
  { id: 's4', label: 'Add a 4th word & random digits', example: 'garden-cobalt-lantern-839-fjord', note: '31 characters of varied, unrelated concepts with high effective entropy.' },
];

export function GuidelinesView({ embedded = false }: { embedded?: boolean }) {
  const [buildStep, setBuildStep] = useState(0);
  const currentBuild = BUILD_STEPS[buildStep];
  const buildAnalysis = useMemo(() => analyzePassword(currentBuild.example), [currentBuild]);

  return (
    <div id="security-guidelines-section" className="view-frame" style={embedded ? { marginBlockStart: '2.25rem', paddingBlockStart: '2.25rem', borderBlockStart: '1px solid var(--border-subtle)' } : undefined}>
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <BookOpenCheck size={14} aria-hidden="true" /> Suite 06 // Defensive Playbook
          </div>
          {embedded ? (
            <h2 id="guidelines-heading" tabIndex={-1} className="section-title">
              Security Guidelines — Become Your Own First Line of Defence
            </h2>
          ) : (
            <h1 id="main-heading" tabIndex={-1} className="section-title">
              Security Guidelines — Become Your Own First Line of Defence
            </h1>
          )}
          <p className="section-subtitle">
            Practical, beginner-friendly practices that dramatically reduce account compromise risk —
            without memorizing cryptic strings.
          </p>
        </div>
      </div>

      {/* 9 Practical Guidelines Grid */}
      <section aria-labelledby="guidelines-list-heading">
        <h2 id="guidelines-list-heading" className="visually-hidden">Core password security guidelines</h2>
        <div className="grid-auto-cards">
          {SECURITY_GUIDELINES.map((item, idx) => (
            <article key={item.id} className="panel panel-tight" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--teal)' }}>
                  GUIDE {String(idx + 1).padStart(2, '0')}
                </span>
                <span className={`badge ${item.priority === 'Essential' ? 'badge-green' : item.priority === 'Core' ? 'badge-teal' : 'badge-cyan'}`}>
                  {item.priority}
                </span>
              </div>
              <h3 style={{ fontSize: '0.97rem' }}>{item.title}</h3>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{item.summary}</p>
              <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginBlockStart: 'auto', paddingTop: '0.35rem' }}>
                Why it matters: {item.whyItMatters}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Weak vs Strong — Learn the Difference */}
      <section className="panel panel-accent" aria-labelledby="wvs-heading">
        <div className="panel-heading">
          <h2 id="wvs-heading" className="panel-title">
            Weak vs Strong — Learn the Difference
          </h2>
          <span className="badge badge-amber">Fictional Examples Only</span>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBlockEnd: '1rem' }}>
          <AlertTriangle size={14} style={{ color: 'var(--amber)', verticalAlign: '-2px', marginInlineEnd: '0.35rem' }} aria-hidden="true" />
          All examples below are fictional illustrations for learning. <strong>Do not copy or reuse demonstration
          passwords for your actual accounts.</strong>
        </p>

        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {WEAK_VS_STRONG_EXAMPLES.map((ex) => {
            const weakScore = analyzePassword(ex.weakExample).score;
            const strongScore = analyzePassword(ex.strongExample).score;
            return (
              <div key={ex.id} className="panel panel-tight" style={{ background: 'rgba(8, 16, 28, 0.78)' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--teal)', marginBlockEnd: '0.55rem' }}>
                  Strategy: {ex.method}
                </div>
                <div className="grid-2" style={{ gap: '0.9rem' }}>
                  <div className="finding-card finding-high">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--coral)', fontSize: '0.78rem', fontWeight: 700 }}>
                        <XCircle size={15} aria-hidden="true" /> WEAK
                      </span>
                      <span className="badge badge-coral">{weakScore} / 100</span>
                    </div>
                    <code className="mono" style={{ fontSize: '0.98rem', color: 'var(--text-primary)', marginBlock: '0.15rem' }}>
                      {ex.weakExample}
                    </code>
                    <p style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>{ex.weakReason}</p>
                  </div>
                  <div className="finding-card finding-good">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--green)', fontSize: '0.78rem', fontWeight: 700 }}>
                        <CheckCircle2 size={15} aria-hidden="true" /> STRONG
                      </span>
                      <span className="badge badge-green">{strongScore} / 100</span>
                    </div>
                    <code className="mono" style={{ fontSize: '0.98rem', color: '#a7f3d0', marginBlock: '0.15rem', wordBreak: 'break-all' }}>
                      {ex.strongExample}
                    </code>
                    <p style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>{ex.strongReason}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Password-Building Guide */}
      <section className="panel" aria-labelledby="builder-guide-heading">
        <div className="panel-heading">
          <h2 id="builder-guide-heading" className="panel-title">
            <ShieldCheck size={17} style={{ color: 'var(--teal)' }} aria-hidden="true" />
            Interactive Password-Building Guide
          </h2>
          <span className="panel-kicker">STEP {buildStep + 1} OF {BUILD_STEPS.length}</span>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBlockEnd: '1rem' }}>
          Click each stage below to observe how structural upgrades change score and effective entropy:
        </p>

        <div className="chip-row" style={{ marginBlockEnd: '1.1rem' }} role="tablist" aria-label="Password building stages">
          {BUILD_STEPS.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={buildStep === idx}
              className="btn btn-sm"
              style={{
                borderColor: buildStep === idx ? 'var(--teal)' : undefined,
                background: buildStep === idx ? 'var(--teal-soft)' : undefined,
                color: buildStep === idx ? 'var(--teal)' : undefined,
              }}
              onClick={() => setBuildStep(idx)}
            >
              {idx + 1}. {st.label}
            </button>
          ))}
        </div>

        <div className="panel panel-tight" style={{ background: 'rgba(6, 13, 22, 0.85)', borderColor: 'var(--border-strong)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <div>
              <div style={{ fontSize: '0.73rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Fictional Stage {buildStep + 1} Specimen
              </div>
              <code className="mono" style={{ fontSize: '1.18rem', fontWeight: 700, color: 'var(--text-primary)', wordBreak: 'break-all' }}>
                {currentBuild.example}
              </code>
            </div>
            <div style={{ textAlign: 'end' }}>
              <span className="mono" style={{ fontSize: '1.35rem', fontWeight: 750, color: getStrengthColor(buildAnalysis.score) }}>
                {buildAnalysis.score}/100
              </span>
              <div>
                <span className={`badge ${getStrengthBadgeClass(buildAnalysis.classification)}`}>
                  {buildAnalysis.classification} · {buildAnalysis.effectiveEntropyBits} bits
                </span>
              </div>
            </div>
          </div>

          <div className="strength-track" style={{ marginBlock: '0.85rem' }}>
            <div
              className="strength-fill"
              style={{
                width: `${buildAnalysis.score}%`,
                background: getStrengthColor(buildAnalysis.score),
              }}
            />
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{currentBuild.note}</p>
        </div>
      </section>
    </div>
  );
}
