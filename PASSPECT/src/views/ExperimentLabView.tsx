import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FlaskConical,
  KeyRound,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  analyzePassword,
  generatePassphrase,
  generateRandomPassword,
} from '../engine/analyzer';
import { getStrengthBadgeClass, getStrengthColor } from '../components/ScoreGauge';

const LAB_PRESETS = [
  { id: 'summer', label: 'summer123', value: 'summer123' },
  { id: 'qwerty', label: 'qwerty', value: 'qwerty' },
  { id: 'winter', label: 'Winter2024!', value: 'Winter2024!' },
  { id: 'dog', label: 'dog2022', value: 'dog2022' },
];

export function ExperimentLabView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [baseline, setBaseline] = useState('summer123');
  const [current, setCurrent] = useState('summer123');

  // Random password generator state
  const [genLen, setGenLen] = useState(18);
  const [genUpper, setGenUpper] = useState(true);
  const [genLower, setGenLower] = useState(true);
  const [genDigits, setGenDigits] = useState(true);
  const [genSymbols, setGenSymbols] = useState(true);
  const [generatedRandom, setGeneratedRandom] = useState(() =>
    generateRandomPassword({ length: 18, upper: true, lower: true, digits: true, symbols: true })
  );

  // Passphrase generator state
  const [phraseWords, setPhraseWords] = useState(4);
  const [phraseSep, setPhraseSep] = useState('-');
  const [phraseNum, setPhraseNum] = useState(true);
  const [generatedPhrase, setGeneratedPhrase] = useState(() => generatePassphrase(4, '-', true));

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const beforeAnalysis = useMemo(() => analyzePassword(baseline), [baseline]);
  const afterAnalysis = useMemo(() => analyzePassword(current), [current]);

  const deltaScore = afterAnalysis.score - beforeAnalysis.score;
  const deltaBits = Math.round((afterAnalysis.effectiveEntropyBits - beforeAnalysis.effectiveEntropyBits) * 10) / 10;

  const copyText = async (text: string, id: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(`${label} copied to clipboard.`);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      onNotify('Clipboard access unavailable in this browser context.');
    }
  };

  const applyPreset = (val: string) => {
    setBaseline(val);
    setCurrent(val);
  };

  // Interactive mutation actions on the synthetic sandbox string
  const mutateExtend = () => {
    const extra = generateRandomPassword({ length: 4, upper: true, lower: true, digits: true, symbols: false });
    setCurrent((prev) => prev + extra);
  };

  const mutateAddUpper = () => {
    setCurrent((prev) => {
      if (/[A-Z]/.test(prev)) return prev + 'R';
      const mid = Math.floor(prev.length / 2);
      return prev.slice(0, mid) + prev[mid].toUpperCase() + prev.slice(mid + 1);
    });
  };

  const mutateAddSymbols = () => {
    const syms = ['#', '$', '!', '%', '&', '?'];
    const s1 = syms[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] % syms.length)];
    const s2 = syms[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] % syms.length)];
    setCurrent((prev) => {
      const mid = Math.max(1, Math.floor(prev.length / 2));
      return `${prev.slice(0, mid)}${s1}${prev.slice(mid)}${s2}`;
    });
  };

  const mutateRemoveSequence = () => {
    setCurrent((prev) =>
      prev
        .replace(/1234567890|123456789|12345678|1234567|123456|12345|1234|123/g, '9k4')
        .replace(/20[0-3]\d|19[4-9]\d/g, '7q2')
        .replace(/qwerty/gi, 'm4#x9V')
    );
  };

  const mutateToPassphrase = () => {
    setCurrent(generatePassphrase(4, '-', true));
  };

  const mutateToRandom = () => {
    setCurrent(generateRandomPassword({ length: 18, upper: true, lower: true, digits: true, symbols: true }));
  };

  const regenerateRandom = () => {
    const next = generateRandomPassword({
      length: genLen,
      upper: genUpper,
      lower: genLower,
      digits: genDigits,
      symbols: genSymbols,
    });
    setGeneratedRandom(next);
  };

  const regeneratePhrase = () => {
    setGeneratedPhrase(generatePassphrase(phraseWords, phraseSep, phraseNum));
  };

  return (
    <div className="view-frame">
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <FlaskConical size={14} aria-hidden="true" /> Suite 04 // Isolated Synthetic Construction Sandbox
          </div>
          <h1 id="main-heading" tabIndex={-1} className="section-title">
            Experiment Lab
          </h1>
          <p className="section-subtitle">
            Safely experiment with synthetic examples — completely separate from the real Password Analyzer.
            Mutate weak starting passwords, inspect before-and-after deltas, and generate strong alternatives.
          </p>
        </div>
      </div>

      {/* Interactive Workbench */}
      <section className="panel panel-accent reticle">
        <div className="panel-heading">
          <h2 className="panel-title">Synthetic Specimen Workbench</h2>
          <span className="panel-kicker">ISOLATED FROM ANALYZER</span>
        </div>

        <div style={{ marginBlockEnd: '1rem' }}>
          <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBlockEnd: '0.45rem' }}>
            1. Choose a weak synthetic starting point:
          </span>
          <div className="chip-row">
            {LAB_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip-btn"
                aria-pressed={baseline === p.value}
                onClick={() => applyPreset(p.value)}
              >
                <span className="mono">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        <label htmlFor="lab-working-input" className="field-label">
          2. Edit manually or apply mutations below (synthetic examples only)
        </label>
        <input
          id="lab-working-input"
          type="text"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className="lab-input"
          autoComplete="off"
          spellCheck={false}
        />

        <div className="chip-row" style={{ marginBlockStart: '0.85rem' }}>
          <button type="button" className="btn btn-sm" onClick={mutateExtend}>
            +4 Random Chars
          </button>
          <button type="button" className="btn btn-sm" onClick={mutateAddUpper}>
            + Uppercase Mix
          </button>
          <button type="button" className="btn btn-sm" onClick={mutateAddSymbols}>
            + Internal Symbols
          </button>
          <button type="button" className="btn btn-sm" onClick={mutateRemoveSequence}>
            Strip Sequence / Year
          </button>
          <button type="button" className="btn btn-sm" onClick={mutateToPassphrase}>
            <Wand2 size={14} aria-hidden="true" /> Convert to Passphrase
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={mutateToRandom}>
            <Sparkles size={14} aria-hidden="true" /> Randomize (18 chars)
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCurrent(baseline)}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>

        {/* Before vs After Comparison */}
        <div
          style={{
            marginBlockStart: '1.35rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1rem',
            alignItems: 'stretch',
          }}
        >
          <div className="metric-card" style={{ padding: '1.1rem', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="metric-label">Before (Baseline)</span>
              <span className={`badge ${getStrengthBadgeClass(beforeAnalysis.classification, beforeAnalysis.length > 0)}`}>
                {beforeAnalysis.classification}
              </span>
            </div>
            <code className="mono" style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
              {baseline}
            </code>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBlockStart: '0.2rem' }}>
              <span className="metric-value" style={{ color: getStrengthColor(beforeAnalysis.score) }}>
                {beforeAnalysis.score} / 100
              </span>
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {beforeAnalysis.effectiveEntropyBits} eff. bits · {beforeAnalysis.length} ch
              </span>
            </div>
            <div className="strength-track">
              <div className="strength-fill" style={{ width: `${beforeAnalysis.score}%`, background: getStrengthColor(beforeAnalysis.score) }} />
            </div>
          </div>

          <div className="metric-card" style={{ padding: '1.1rem', gap: '0.5rem', borderColor: 'var(--border-accent)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="metric-label" style={{ color: 'var(--teal)' }}>
                After (Experiment)
              </span>
              <span className={`badge ${getStrengthBadgeClass(afterAnalysis.classification, afterAnalysis.length > 0)}`}>
                {afterAnalysis.classification}
              </span>
            </div>
            <code className="mono" style={{ fontSize: '0.96rem', color: 'var(--text-primary)', wordBreak: 'break-all' }}>
              {current || '(empty)'}
            </code>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBlockStart: '0.2rem' }}>
              <span className="metric-value" style={{ color: getStrengthColor(afterAnalysis.score, current.length > 0) }}>
                {afterAnalysis.score} / 100
              </span>
              <span className="mono" style={{ fontSize: '0.78rem', color: deltaScore >= 0 ? 'var(--green)' : 'var(--coral)', fontWeight: 600 }}>
                {deltaScore >= 0 ? '+' : ''}{deltaScore} pts · {deltaBits >= 0 ? '+' : ''}{deltaBits} bits
              </span>
            </div>
            <div className="strength-track">
              <div className="strength-fill" style={{ width: `${afterAnalysis.score}%`, background: getStrengthColor(afterAnalysis.score, current.length > 0) }} />
            </div>
          </div>
        </div>
      </section>

      {/* Generators */}
      <div className="grid-2">
        {/* Random Password Generator */}
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">
              <KeyRound size={17} style={{ color: 'var(--cyan)' }} aria-hidden="true" />
              Random Password Generator
            </h2>
            <span className="panel-kicker">WEB CRYPTO CSPRNG</span>
          </div>

          <div
            style={{
              padding: '0.95rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: '#050b13',
              border: '1px solid var(--border-strong)',
              fontFamily: 'var(--font-mono)',
              fontSize: '1.05rem',
              wordBreak: 'break-all',
              marginBlockEnd: '0.85rem',
              color: '#a7f3d0',
            }}
          >
            {generatedRandom}
          </div>

          <div style={{ marginBlockEnd: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBlockEnd: '0.3rem' }}>
              <label htmlFor="gen-len">Length</label>
              <span className="mono" style={{ color: 'var(--teal)' }}>{genLen} characters</span>
            </div>
            <input
              id="gen-len"
              type="range"
              min={12}
              max={32}
              value={genLen}
              onChange={(e) => {
                const v = Number(e.target.value);
                setGenLen(v);
                setGeneratedRandom(
                  generateRandomPassword({ length: v, upper: genUpper, lower: genLower, digits: genDigits, symbols: genSymbols })
                );
              }}
              className="lab-range"
            />
          </div>

          <div className="grid-2" style={{ gap: '0.45rem', marginBlockEnd: '1rem' }}>
            {[
              { label: 'Uppercase (A–Z)', checked: genUpper, set: setGenUpper },
              { label: 'Lowercase (a–z)', checked: genLower, set: setGenLower },
              { label: 'Digits (2–9)', checked: genDigits, set: setGenDigits },
              { label: 'Symbols (!@#...)', checked: genSymbols, set: setGenSymbols },
            ].map((opt) => (
              <label
                key={opt.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.81rem',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => {
                    opt.set(e.target.checked);
                  }}
                />
                {opt.label}
              </label>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={regenerateRandom}>
              <RefreshCw size={14} aria-hidden="true" /> Regenerate
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => copyText(generatedRandom, 'rand', 'Random password')}
            >
              {copiedId === 'rand' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              {copiedId === 'rand' ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCurrent(generatedRandom)}>
              Send to Workbench <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Memorable Passphrase Generator */}
        <section className="panel">
          <div className="panel-heading">
            <h2 className="panel-title">
              <Sparkles size={17} style={{ color: 'var(--teal)' }} aria-hidden="true" />
              Passphrase Generator
            </h2>
            <span className="panel-kicker">MEMORABLE &amp; LONG</span>
          </div>

          <div
            style={{
              padding: '0.95rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: '#050b13',
              border: '1px solid var(--border-strong)',
              fontFamily: 'var(--font-mono)',
              fontSize: '1.02rem',
              wordBreak: 'break-all',
              marginBlockEnd: '0.85rem',
              color: '#7dd3fc',
            }}
          >
            {generatedPhrase}
          </div>

          <div className="grid-2" style={{ gap: '0.75rem', marginBlockEnd: '0.95rem' }}>
            <div>
              <label htmlFor="phrase-words" className="field-label" style={{ fontSize: '0.78rem' }}>
                Word Count ({phraseWords})
              </label>
              <input
                id="phrase-words"
                type="range"
                min={3}
                max={6}
                value={phraseWords}
                onChange={(e) => {
                  const wc = Number(e.target.value);
                  setPhraseWords(wc);
                  setGeneratedPhrase(generatePassphrase(wc, phraseSep, phraseNum));
                }}
                className="lab-range"
              />
            </div>
            <div>
              <label htmlFor="phrase-sep" className="field-label" style={{ fontSize: '0.78rem' }}>
                Separator
              </label>
              <select
                id="phrase-sep"
                value={phraseSep}
                onChange={(e) => {
                  setPhraseSep(e.target.value);
                  setGeneratedPhrase(generatePassphrase(phraseWords, e.target.value, phraseNum));
                }}
                className="lab-input"
                style={{ minBlockSize: '36px', fontSize: '0.85rem', padding: '0.35rem 0.65rem' }}
              >
                <option value="-" style={{ background: '#0a1422' }}>Hyphen (-)</option>
                <option value="_" style={{ background: '#0a1422' }}>Underscore (_)</option>
                <option value="." style={{ background: '#0a1422' }}>Period (.)</option>
                <option value=" " style={{ background: '#0a1422' }}>Space ( )</option>
              </select>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBlockEnd: '1rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={phraseNum}
              onChange={(e) => {
                setPhraseNum(e.target.checked);
                setGeneratedPhrase(generatePassphrase(phraseWords, phraseSep, e.target.checked));
              }}
            />
            Append random 3-digit token
          </label>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={regeneratePhrase}>
              <RefreshCw size={14} aria-hidden="true" /> New Passphrase
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => copyText(generatedPhrase, 'phrase', 'Passphrase')}
            >
              {copiedId === 'phrase' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              {copiedId === 'phrase' ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCurrent(generatedPhrase)}>
              Send to Workbench <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
