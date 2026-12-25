import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Cpu,
  Info,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  analyzePassword,
  formatEducationalDuration,
  formatGuessSpace,
} from '../engine/analyzer';
import { ATTACK_SCENARIOS } from '../data/education';

type SimTab = 'brute' | 'dictionary' | 'pattern';

const RATE_MODELS = [
  { id: 'online', label: 'Online Throttled (100 / sec)', gps: 100, note: 'Illustrative rate-limited web login' },
  { id: 'slowhash', label: 'Salted Slow Hash (10⁴ / sec)', gps: 1e4, note: 'Illustrative modern KDF defense' },
  { id: 'fasthash', label: 'Offline Fast Hash (10¹⁰ / sec)', gps: 1e10, note: 'Illustrative leaked unsalted fast hash' },
];

export function SimulatorView() {
  const [activeTab, setActiveTab] = useState<SimTab>('brute');

  // Brute Force controls (synthetic math only)
  const [bfLength, setBfLength] = useState(10);
  const [bfLower, setBfLower] = useState(true);
  const [bfUpper, setBfUpper] = useState(true);
  const [bfDigits, setBfDigits] = useState(true);
  const [bfSymbols, setBfSymbols] = useState(false);
  const [rateId, setRateId] = useState('fasthash');

  // Dictionary & Pattern controls (strictly synthetic scenarios)
  const [scenarioId, setScenarioId] = useState(ATTACK_SCENARIOS[1].id);
  const [simRunning, setSimRunning] = useState(false);
  const [simProgress, setSimProgress] = useState(0);
  const [simLogs, setSimLogs] = useState<Array<{ text: string; tone: 'info' | 'warn' | 'hit' | 'ok' }>>([]);
  const timerRef = useRef<number | null>(null);

  const selectedScenario = useMemo(
    () => ATTACK_SCENARIOS.find((s) => s.id === scenarioId) ?? ATTACK_SCENARIOS[0],
    [scenarioId]
  );

  const scenarioAnalysis = useMemo(
    () => analyzePassword(selectedScenario.password),
    [selectedScenario]
  );

  const activeRate = RATE_MODELS.find((r) => r.id === rateId) ?? RATE_MODELS[2];

  const poolSize =
    (bfLower ? 26 : 0) +
    (bfUpper ? 26 : 0) +
    (bfDigits ? 10 : 0) +
    (bfSymbols ? 32 : 0) || 26;
  const bfBits = bfLength * Math.log2(poolSize);
  const bfSeconds = Math.pow(2, bfBits) / activeRate.gps;

  const lengthComparisons = [6, 8, 10, 12, 16, 20].map((len) => {
    const bits = len * Math.log2(poolSize);
    return {
      len,
      bits,
      space: formatGuessSpace(bits),
      time: formatEducationalDuration(Math.pow(2, bits) / activeRate.gps),
      pct: Math.min(100, (bits / 132) * 100),
    };
  });

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSimRunning(false);
  };

  useEffect(() => () => stopTimer(), []);

  useEffect(() => {
    stopTimer();
    setSimProgress(0);
    setSimLogs([]);
  }, [activeTab, scenarioId]);

  const runDictionarySimulation = () => {
    stopTimer();
    setSimRunning(true);
    setSimProgress(0);
    const scen = selectedScenario;
    const isHit = scen.dictHitAttempt !== null;
    const steps: Array<{ pct: number; text: string; tone: 'info' | 'warn' | 'hit' | 'ok' }> = [
      { pct: 12, text: `[SIM] Initializing local synthetic lexicon (demo sample: "${scen.label}")...`, tone: 'info' },
      { pct: 28, text: '[SIM] Pass 1/4: Checking top common literal entries...', tone: 'info' },
      ...(isHit && (scen.dictHitAttempt ?? 9999) <= 50
        ? [
            { pct: 55, text: `[SIM] MATCH at simulated candidate #${scen.dictHitAttempt}: ${scen.dictLabel}.`, tone: 'hit' as const },
            { pct: 100, text: '[SIM] Educational outcome: Common entries are exposed immediately without brute force.', tone: 'warn' as const },
          ]
        : [
            { pct: 46, text: '[SIM] Pass 1 clear. Expanding Pass 2/4: Keyboard walks & numeric sequences...', tone: 'info' as const },
            { pct: 66, text: '[SIM] Pass 3/4: Applying rule mutations (Capitalize + Year + "!" / Leetspeak)...', tone: 'warn' as const },
            ...(isHit
              ? [
                  { pct: 86, text: `[SIM] MATCH at simulated candidate #${scen.dictHitAttempt}: ${scen.dictLabel}.`, tone: 'hit' as const },
                  { pct: 100, text: '[SIM] Educational outcome: Predictable mutations collapse apparent complexity.', tone: 'warn' as const },
                ]
              : [
                  { pct: 84, text: '[SIM] Pass 4/4: Multi-word structure exceeds single-word dictionary scope...', tone: 'info' as const },
                  { pct: 100, text: '[SIM] NO MATCH in simulated dictionary & simple-rule lists (synthetic demo).', tone: 'ok' as const },
                ]),
          ]),
    ];

    setSimLogs([]);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      const next = steps[idx];
      if (!next) {
        stopTimer();
        return;
      }
      setSimProgress(next.pct);
      setSimLogs((prev) => [...prev, { text: next.text, tone: next.tone }]);
      idx++;
    }, 520);
  };

  const runPatternSimulation = () => {
    stopTimer();
    setSimRunning(true);
    setSimProgress(0);
    const scen = selectedScenario;
    const steps: Array<{ pct: number; text: string; tone: 'info' | 'warn' | 'hit' | 'ok' }> = [
      { pct: 15, text: `[SIM] Loading synthetic specimen "${scen.label}" into pattern rule analyzer...`, tone: 'info' },
      ...scen.patternSteps.map((ps, i) => ({
        pct: Math.round(((i + 2) / (scen.patternSteps.length + 2)) * 95),
        text: `[RULE] ${ps.label} -> ${ps.found ? 'FLAGGED' : 'CLEAR'} (${ps.detail})`,
        tone: (ps.found ? 'hit' : 'ok') as 'hit' | 'ok',
      })),
      {
        pct: 100,
        text: `[SIM] Pattern-adjusted effective entropy: ${scenarioAnalysis.effectiveEntropyBits} bits vs ${scenarioAnalysis.rawEntropyBits} raw pool bits.`,
        tone: scenarioAnalysis.effectiveEntropyBits < 45 ? 'warn' : 'ok',
      },
    ];

    setSimLogs([]);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      const next = steps[idx];
      if (!next) {
        stopTimer();
        return;
      }
      setSimProgress(next.pct);
      setSimLogs((prev) => [...prev, { text: next.text, tone: next.tone }]);
      idx++;
    }, 560);
  };

  return (
    <div className="view-frame">
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <Swords size={14} aria-hidden="true" /> Suite 03 // Educational Threat Modeling
          </div>
          <h1 id="main-heading" tabIndex={-1} className="section-title">
            Attack Simulator
          </h1>
          <p className="section-subtitle">
            Understand how attackers prioritize weak choices using three local, educational simulations
            built strictly on synthetic sample scenarios.
          </p>
        </div>
      </div>

      {/* Mandatory Educational Disclaimer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.65rem',
          padding: '0.8rem 1rem',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(251, 191, 36, 0.08)',
          border: '1px solid rgba(251, 191, 36, 0.28)',
          color: '#fde68a',
          fontSize: '0.82rem',
        }}
      >
        <Info size={18} style={{ flexShrink: 0, marginBlockStart: '0.1rem' }} aria-hidden="true" />
        <span>
          <strong>Educational Simulation Notice:</strong> These local demonstrations use synthetic sample
          passwords and simplified mathematical rates to illustrate security concepts. They do not perform
          real password cracking and should not be read as guaranteed real-world cracking times.
        </span>
      </div>

      {/* Tab Navigation */}
      <div className="tab-bar" role="tablist" aria-label="Attack simulation categories">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'brute'}
          className="tab-btn"
          onClick={() => setActiveTab('brute')}
        >
          <Cpu size={16} aria-hidden="true" /> Brute Force Attack
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'dictionary'}
          className="tab-btn"
          onClick={() => setActiveTab('dictionary')}
        >
          <BookOpen size={16} aria-hidden="true" /> Dictionary Attack
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pattern'}
          className="tab-btn"
          onClick={() => setActiveTab('pattern')}
        >
          <Sparkles size={16} aria-hidden="true" /> Pattern-Based Guessing
        </button>
      </div>

      {/* Tab 1: Brute Force */}
      {activeTab === 'brute' && (
        <div className="grid-2">
          <section className="panel panel-accent" role="tabpanel" aria-label="Brute Force simulation controls">
            <div className="panel-heading">
              <h2 className="panel-title">Keyspace Parameters</h2>
              <span className="panel-kicker">MATHEMATICAL MODEL</span>
            </div>

            <div style={{ marginBlockEnd: '1.15rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBlockEnd: '0.4rem' }}>
                <label htmlFor="bf-length" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                  Password Length
                </label>
                <span className="mono" style={{ color: 'var(--teal)', fontWeight: 700 }}>{bfLength} characters</span>
              </div>
              <input
                id="bf-length"
                type="range"
                min={4}
                max={20}
                value={bfLength}
                onChange={(e) => setBfLength(Number(e.target.value))}
                className="lab-range"
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span>4</span><span>10</span><span>16</span><span>20</span>
              </div>
            </div>

            <fieldset style={{ border: 0, padding: 0, margin: '0 0 1.15rem' }}>
              <legend style={{ fontSize: '0.86rem', fontWeight: 600, marginBlockEnd: '0.5rem' }}>
                Character Alphabet Pool (~{poolSize} symbols/position)
              </legend>
              <div className="grid-2" style={{ gap: '0.55rem' }}>
                {[
                  { label: 'Lowercase (26)', checked: bfLower, set: setBfLower },
                  { label: 'Uppercase (26)', checked: bfUpper, set: setBfUpper },
                  { label: 'Digits (10)', checked: bfDigits, set: setBfDigits },
                  { label: 'Symbols (32)', checked: bfSymbols, set: setBfSymbols },
                ].map((opt) => (
                  <label
                    key={opt.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-xs)',
                      border: '1px solid var(--border-subtle)',
                      background: 'rgba(8, 16, 28, 0.7)',
                      fontSize: '0.83rem',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={opt.checked}
                      onChange={(e) => opt.set(e.target.checked)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <label htmlFor="bf-rate" className="field-label">
              Illustrative Guessing Scenario
            </label>
            <select
              id="bf-rate"
              value={rateId}
              onChange={(e) => setRateId(e.target.value)}
              className="lab-input"
              style={{ fontFamily: 'var(--font-sans)', fontSize: '0.88rem', minBlockSize: '42px' }}
            >
              {RATE_MODELS.map((m) => (
                <option key={m.id} value={m.id} style={{ background: '#0a1422' }}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="field-hint">{activeRate.note}</p>

            <div className="grid-2" style={{ marginBlockStart: '1.15rem' }}>
              <div className="metric-card">
                <span className="metric-label">Total Combinations</span>
                <span className="metric-value" style={{ fontSize: '1.08rem', color: 'var(--cyan)' }}>
                  {formatGuessSpace(bfBits)}
                </span>
                <span className="metric-note">{bfBits.toFixed(1)} theoretical bits</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Illustrative Exhaustion</span>
                <span className="metric-value" style={{ fontSize: '1.08rem', color: bfBits >= 75 ? 'var(--green)' : bfBits >= 50 ? 'var(--amber)' : 'var(--coral)' }}>
                  {formatEducationalDuration(bfSeconds)}
                </span>
                <span className="metric-note">Worst-case uniform random</span>
              </div>
            </div>
          </section>

          <section className="panel" aria-label="Length scaling comparison chart">
            <div className="panel-heading">
              <h2 className="panel-title">Why Length Multiplies Defense</h2>
              <span className="panel-kicker">LOG SCALE COMPARISON</span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBlockEnd: '1rem' }}>
              Holding your selected alphabet fixed (~{poolSize} symbols), notice how adding just a few characters
              expands the theoretical search space exponentially:
            </p>
            <div style={{ display: 'grid', gap: '0.8rem' }}>
              {lengthComparisons.map((row) => {
                const isSelected = row.len === bfLength;
                return (
                  <div key={row.len}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBlockEnd: '0.28rem', gap: '0.5rem' }}>
                      <span style={{ fontWeight: isSelected ? 700 : 500, color: isSelected ? 'var(--teal)' : 'var(--text-primary)' }}>
                        {row.len} chars {isSelected ? '(selected)' : ''}
                      </span>
                      <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                        {row.time}
                      </span>
                    </div>
                    <div className="comp-track" style={{ blockSize: 12 }}>
                      <div
                        className="comp-fill"
                        style={{
                          width: `${row.pct}%`,
                          background:
                            row.bits >= 80
                              ? 'var(--green)'
                              : row.bits >= 56
                                ? 'var(--teal)'
                                : row.bits >= 40
                                  ? 'var(--amber)'
                                  : 'var(--coral)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="quote-banner" style={{ marginBlockStart: '1.25rem', fontSize: '0.86rem' }}>
              Real attackers rarely start with blind brute force. Whenever human habits shrink the pattern space,
              actual exposure is far smaller than raw brute-force math suggests.
            </div>
          </section>
        </div>
      )}

      {/* Tab 2 & 3: Dictionary Attack / Pattern-Based Guessing */}
      {(activeTab === 'dictionary' || activeTab === 'pattern') && (
        <div className="grid-2">
          <section className="panel panel-accent" role="tabpanel">
            <div className="panel-heading">
              <h2 className="panel-title">
                {activeTab === 'dictionary' ? 'Select Synthetic Dictionary Target' : 'Select Synthetic Pattern Target'}
              </h2>
              <span className="panel-kicker">SYNTHETIC SAMPLES</span>
            </div>
            <div style={{ display: 'grid', gap: '0.55rem', marginBlockEnd: '1.1rem' }}>
              {ATTACK_SCENARIOS.map((sc) => {
                const active = sc.id === scenarioId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setScenarioId(sc.id)}
                    style={{
                      textAlign: 'start',
                      padding: '0.72rem 0.9rem',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${active ? 'var(--teal)' : 'var(--border-subtle)'}`,
                      background: active ? 'var(--teal-soft)' : 'rgba(8, 16, 28, 0.72)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <code className="mono" style={{ fontWeight: 700, color: active ? 'var(--teal)' : 'var(--text-primary)' }}>
                        {sc.label}
                      </code>
                      <span className={`badge ${sc.dictHitAttempt === null ? 'badge-green' : 'badge-coral'}`}>
                        {sc.dictHitAttempt === null ? 'Resists List' : 'Vulnerable'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBlockStart: '0.25rem' }}>
                      {sc.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={activeTab === 'dictionary' ? runDictionarySimulation : runPatternSimulation}
                disabled={simRunning}
              >
                <Play size={15} aria-hidden="true" />
                {simRunning ? 'Simulating...' : activeTab === 'dictionary' ? 'Run Dictionary Demo' : 'Run Pattern Scan'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  stopTimer();
                  setSimProgress(0);
                  setSimLogs([]);
                }}
              >
                <RotateCcw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
          </section>

          <section className="panel" aria-label="Educational simulation output">
            <div className="panel-heading">
              <h2 className="panel-title">Simulation Telemetry Feed</h2>
              <span className="panel-kicker mono">{simProgress}% COMPLETE</span>
            </div>

            <div className="strength-track" style={{ marginBlockEnd: '1rem' }} role="progressbar" aria-valuenow={simProgress} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="strength-fill"
                style={{
                  width: `${simProgress}%`,
                  background: simProgress === 100 && selectedScenario.dictHitAttempt !== null ? 'var(--coral)' : 'var(--teal)',
                }}
              />
            </div>

            <div className="sim-feed" aria-live="polite">
              {simLogs.length === 0 ? (
                <div style={{ color: 'var(--text-muted)' }}>
                  &gt; Ready. Select a synthetic specimen on the left and start the educational simulation.
                </div>
              ) : (
                simLogs.map((entry, idx) => (
                  <div key={idx} className={`sim-line-${entry.tone}`}>
                    {entry.text}
                  </div>
                ))
              )}
            </div>

            <div className="grid-2" style={{ marginBlockStart: '1rem' }}>
              <div className="metric-card">
                <span className="metric-label">Raw Pool Entropy</span>
                <span className="metric-value">{scenarioAnalysis.rawEntropyBits} bits</span>
                <span className="metric-note">{selectedScenario.bruteNote}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Effective Forensic</span>
                <span
                  className="metric-value"
                  style={{ color: scenarioAnalysis.effectiveEntropyBits >= 65 ? 'var(--green)' : 'var(--coral)' }}
                >
                  {scenarioAnalysis.effectiveEntropyBits} bits
                </span>
                <span className="metric-note">Score: {scenarioAnalysis.score}/100 ({scenarioAnalysis.classification})</span>
              </div>
            </div>

            <div className="finding-card" style={{ marginBlockStart: '1rem', borderInlineStartColor: selectedScenario.dictHitAttempt === null ? 'var(--green)' : 'var(--amber)' }}>
              <strong style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                {selectedScenario.dictHitAttempt === null ? (
                  <ShieldCheck size={15} style={{ color: 'var(--green)' }} aria-hidden="true" />
                ) : (
                  <AlertTriangle size={15} style={{ color: 'var(--amber)' }} aria-hidden="true" />
                )}
                Key Takeaway
              </strong>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {selectedScenario.dictLabel}. Even passwords using uppercase, numbers, and symbols fall quickly when built from predictable words, years, or keyboard walks.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
