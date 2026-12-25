import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Menu,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { analyzePassword } from './engine/analyzer';
import { BrandMark } from './components/BrandMark';
import { ReportModal } from './components/ReportModal';
import { getStrengthBadgeClass } from './components/ScoreGauge';
import { NavSection, OverviewView } from './views/OverviewView';
import { AnalyzerView } from './views/AnalyzerView';
import { XRayView } from './views/XRayView';
import { SimulatorView } from './views/SimulatorView';
import { ExperimentLabView } from './views/ExperimentLabView';
import { PsychologyView } from './views/PsychologyView';
import { GuidelinesView } from './views/GuidelinesView';

const NAV_ITEMS: Array<{ id: NavSection; label: string; title: string }> = [
  { id: 'overview', label: 'Overview', title: 'PASSPECT — Dissect. Detect. Defend.' },
  { id: 'analyzer', label: 'Password Analyzer', title: 'Password Analyzer | PASSPECT' },
  { id: 'xray', label: 'Password X-Ray', title: 'Password X-Ray | PASSPECT' },
  { id: 'simulator', label: 'Attack Simulator', title: 'Attack Simulator | PASSPECT' },
  { id: 'lab', label: 'Experiment Lab', title: 'Experiment Lab | PASSPECT' },
  { id: 'psychology', label: 'Psychology Corner', title: 'Psychology Corner | PASSPECT' },
  { id: 'guidelines', label: 'Security Guidelines', title: 'Security Guidelines | PASSPECT' },
];

export default function App() {
  // Strictly volatile in-memory state — never persisted to localStorage, sessionStorage, cookies, or URL
  const [password, setPassword] = useState('');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const match = NAV_ITEMS.find((n) => n.id === activeSection);
    document.title = match ? match.title : 'PASSPECT — Dissect. Detect. Defend.';
  }, [activeSection]);

  const handleNavigate = useCallback((section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    if (section === 'guidelines') {
      requestAnimationFrame(() => {
        const el = document.getElementById('security-guidelines-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleLoadSpecimen = useCallback(
    (value: string, label: string) => {
      setPassword(value);
      setActiveSection('analyzer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify(`Loaded synthetic specimen: ${label}`);
    },
    [notify]
  );

  const handleClearSpecimen = useCallback(() => {
    setPassword('');
    notify('Specimen purged from browser memory.');
  }, [notify]);

  const hasSpecimen = password.length > 0;
  const showEducationStack = activeSection === 'psychology' || activeSection === 'guidelines';

  return (
    <div className="app-shell">
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Global Header */}
      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => handleNavigate('overview')}
            aria-label="PASSPECT home — Dissect. Detect. Defend."
          >
            <BrandMark size={34} />
            <span className="brand-text">
              <span className="brand-name">PASSPECT</span>
              <span className="brand-tagline">Dissect. Detect. Defend.</span>
            </span>
          </button>

          <nav className="primary-nav" aria-label="Primary">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="nav-link-btn"
                    aria-current={activeSection === item.id ? 'page' : undefined}
                    onClick={() => handleNavigate(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <div
              className="session-pill"
              title="All analysis executes strictly inside your browser with zero network transmission or storage."
            >
              <span className="session-dot" aria-hidden="true" />
              <span className="session-pill-label">Local-Only Session</span>
            </div>

            <button
              type="button"
              className="mobile-menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Menu</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav id="mobile-nav-drawer" className="mobile-drawer" aria-label="Mobile">
            <ul className="mobile-drawer-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="nav-link-btn"
                    aria-current={activeSection === item.id ? 'page' : undefined}
                    onClick={() => handleNavigate(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      {/* Main Forensic Workspace */}
      <main className="main-content">
        {/* Persistent Active Specimen Telemetry Bar */}
        {activeSection !== 'overview' && (
          <div className="specimen-bar" style={{ marginBlockEnd: '1.25rem' }} aria-label="Active session telemetry">
            <div className="specimen-bar-left">
              <span className="specimen-tag">{analysis.specimenCode}</span>
              <span>
                {hasSpecimen ? (
                  <>
                    Length: <strong className="mono">{analysis.length}</strong> · Effective Entropy:{' '}
                    <strong className="mono">{analysis.effectiveEntropyBits} bits</strong>
                  </>
                ) : (
                  'No active password in Analyzer memory'
                )}
              </span>
              {hasSpecimen && (
                <span className={`badge ${getStrengthBadgeClass(analysis.classification, true)}`}>
                  {analysis.score}/100 · {analysis.classification}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setReportOpen(true)}
              >
                <FileText size={14} aria-hidden="true" /> Security Report
              </button>
              {hasSpecimen && (
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-sm"
                  onClick={handleClearSpecimen}
                >
                  <Trash2 size={14} aria-hidden="true" /> Purge Memory
                </button>
              )}
            </div>
          </div>
        )}

        {activeSection === 'overview' && (
          <OverviewView
            analysis={analysis}
            onNavigate={handleNavigate}
            onLoadSpecimen={handleLoadSpecimen}
            onOpenReport={() => setReportOpen(true)}
          />
        )}

        {activeSection === 'analyzer' && (
          <AnalyzerView
            password={password}
            onPasswordChange={setPassword}
            analysis={analysis}
            onNavigate={handleNavigate}
            onOpenReport={() => setReportOpen(true)}
            onClear={handleClearSpecimen}
          />
        )}

        {activeSection === 'xray' && (
          <XRayView
            password={password}
            onPasswordChange={setPassword}
            analysis={analysis}
          />
        )}

        {activeSection === 'simulator' && <SimulatorView />}

        {activeSection === 'lab' && <ExperimentLabView onNotify={notify} />}

        {/* Psychology Corner followed directly by Security Guidelines */}
        {showEducationStack && (
          <>
            <PsychologyView />
            <GuidelinesView embedded />
          </>
        )}
      </main>

      {/* Consolidated Redacted Report Dialog */}
      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        analysis={analysis}
        onNotify={notify}
      />

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldCheck size={16} style={{ color: 'var(--teal)' }} aria-hidden="true" />
            <span>
              <strong style={{ color: 'var(--text-primary)', letterSpacing: '0.08em' }}>PASSPECT</strong> — Dissect. Detect. Defend.
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem', alignItems: 'center' }}>
            <span>100% browser-local examination · Zero telemetry · Zero password retention</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setReportOpen(true)}
            >
              <FileText size={14} aria-hidden="true" /> Export Redacted Report
            </button>
          </div>
        </div>
      </footer>

      {/* Accessible Live Notification Toast */}
      {toast && (
        <div className="privacy-toast" role="status" aria-live="polite">
          <ShieldCheck size={16} style={{ color: 'var(--teal)', flexShrink: 0 }} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
