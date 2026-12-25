import { useEffect, useMemo, useRef } from 'react';
import { Download, FileJson, FileText, Printer, ShieldCheck, X } from 'lucide-react';
import { AnalysisResult } from '../engine/analyzer';
import {
  buildRedactedReport,
  formatReportAsText,
  printReportHtml,
  triggerFileDownload,
} from '../engine/report';
import { getStrengthBadgeClass } from './ScoreGauge';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  analysis: AnalysisResult;
  onNotify: (msg: string) => void;
}

export function ReportModal({ open, onClose, analysis, onNotify }: ReportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const report = useMemo(() => buildRedactedReport(analysis), [analysis]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleDownloadTxt = () => {
    const text = formatReportAsText(report);
    triggerFileDownload(`passpect-report-${report.specimenCode.toLowerCase()}.txt`, text, 'text/plain;charset=utf-8');
    onNotify('Redacted TXT security report downloaded locally.');
  };

  const handleDownloadJson = () => {
    const json = JSON.stringify(report, null, 2);
    triggerFileDownload(`passpect-report-${report.specimenCode.toLowerCase()}.json`, json, 'application/json;charset=utf-8');
    onNotify('Redacted JSON security report downloaded locally.');
  };

  const handlePrint = () => {
    printReportHtml(report);
    onNotify('Opened print-ready report window (no password included).');
  };

  return (
    <dialog
      ref={dialogRef}
      className="report-dialog"
      aria-labelledby="report-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="dialog-header">
        <div>
          <div className="eyebrow" style={{ marginBlockEnd: '0.2rem' }}>
            <FileText size={13} aria-hidden="true" /> Consolidated Forensic Dossier
          </div>
          <h2 id="report-dialog-title" style={{ fontSize: '1.15rem' }}>
            Security Report — <span className="mono">{report.specimenCode}</span>
          </h2>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close security report dialog">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="dialog-body">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.75rem 0.95rem',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(52, 211, 153, 0.09)',
            border: '1px solid rgba(52, 211, 153, 0.28)',
            color: '#a7f3d0',
            fontSize: '0.82rem',
          }}
        >
          <ShieldCheck size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>
            <strong>Strict Privacy Redaction:</strong> Your entered password and any matched character fragments are{' '}
            <em>never</em> included in this preview or downloaded files.
          </span>
        </div>

        <div className="grid-3">
          <div className="metric-card">
            <span className="metric-label">Strength Score</span>
            <span className="metric-value">{report.score} / 100</span>
            <span className={`badge ${getStrengthBadgeClass(analysis.classification, analysis.length > 0)}`} style={{ alignSelf: 'flex-start', marginBlockStart: '0.2rem' }}>
              {analysis.length > 0 ? report.classification : 'Pending'}
            </span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Effective Entropy</span>
            <span className="metric-value">{report.entropy.effectiveBits} bits</span>
            <span className="metric-note">Theoretical max: {report.entropy.rawBits} bits</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Specimen Length</span>
            <span className="metric-value">{report.length} chars</span>
            <span className="metric-note">{report.composition.uniqueCount} unique ({report.composition.diversityPct}%)</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <caption className="visually-hidden">Character composition and entropy summary</caption>
            <thead>
              <tr>
                <th scope="col">Upper</th>
                <th scope="col">Lower</th>
                <th scope="col">Digits</th>
                <th scope="col">Symbols</th>
                <th scope="col">Pool Size</th>
                <th scope="col">Shannon Bits</th>
              </tr>
            </thead>
            <tbody className="mono">
              <tr>
                <td>{report.composition.upper}</td>
                <td>{report.composition.lower}</td>
                <td>{report.composition.digit}</td>
                <td>{report.composition.symbol}</td>
                <td>~{report.composition.poolSize}</td>
                <td>{report.entropy.shannonBits}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="panel panel-tight" style={{ background: 'rgba(8, 16, 28, 0.7)' }}>
          <h3 style={{ fontSize: '0.88rem', marginBlockEnd: '0.45rem', color: 'var(--teal)' }}>
            Attack Simulation Observations (Illustrative Only)
          </h3>
          <ul style={{ margin: 0, paddingInlineStart: '1.15rem', fontSize: '0.83rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.3rem' }}>
            <li>
              <strong style={{ color: 'var(--text-primary)' }}>Raw Keyspace:</strong> ~{report.attackObservations.hypotheticalKeyspace} combinations
              (illustrative estimate: {report.attackObservations.illustrativeBruteEstimate} at 10^10 guesses/sec).
            </li>
            <li>
              <strong style={{ color: 'var(--text-primary)' }}>Dictionary Exposure:</strong> {report.attackObservations.dictionaryExposure}
            </li>
            <li>
              <strong style={{ color: 'var(--text-primary)' }}>Pattern Exposure:</strong> {report.attackObservations.patternExposure}
            </li>
          </ul>
        </div>

        <div>
          <h3 style={{ fontSize: '0.88rem', marginBlockEnd: '0.45rem' }}>
            Identified Weaknesses (Redacted — {report.findings.length})
          </h3>
          {report.findings.length === 0 ? (
            <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              {analysis.length === 0
                ? 'Analyze a password first to populate forensic observations.'
                : 'No major predictable weaknesses were flagged by local checks.'}
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.45rem' }}>
              {report.findings.map((f, i) => (
                <div
                  key={`${f.title}-${i}`}
                  className={`finding-card finding-${f.severity.toLowerCase()}`}
                  style={{ padding: '0.6rem 0.85rem' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.83rem' }}>{f.title}</strong>
                    <span className={`badge ${f.severity === 'HIGH' ? 'badge-coral' : f.severity === 'MEDIUM' ? 'badge-amber' : 'badge-cyan'}`}>
                      {f.severity}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>{f.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 style={{ fontSize: '0.88rem', marginBlockEnd: '0.45rem' }}>Personalized Recommendations</h3>
          <ul style={{ margin: 0, paddingInlineStart: '1.15rem', fontSize: '0.83rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.28rem' }}>
            {report.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="dialog-footer">
        <button type="button" className="btn btn-ghost btn-sm" onClick={handleDownloadJson}>
          <FileJson size={15} aria-hidden="true" /> Export JSON
        </button>
        <button type="button" className="btn btn-sm" onClick={handlePrint}>
          <Printer size={15} aria-hidden="true" /> Print / Save PDF
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadTxt}>
          <Download size={15} aria-hidden="true" /> Download TXT Report
        </button>
      </div>
    </dialog>
  );
}
