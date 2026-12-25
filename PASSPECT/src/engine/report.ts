import { AnalysisResult, formatGuessSpace, formatEducationalDuration } from './analyzer';

export interface RedactedReportSummary {
  generatedAt: string;
  specimenCode: string;
  score: number;
  classification: string;
  length: number;
  composition: {
    upper: number;
    lower: number;
    digit: number;
    symbol: number;
    uniqueCount: number;
    diversityPct: number;
    poolSize: number;
  };
  entropy: {
    rawBits: number;
    shannonBits: number;
    effectiveBits: number;
  };
  attackObservations: {
    hypotheticalKeyspace: string;
    illustrativeBruteEstimate: string;
    dictionaryExposure: string;
    patternExposure: string;
  };
  findings: Array<{ severity: string; title: string; summary: string }>;
  strengths: Array<{ title: string; impact: string }>;
  recommendations: string[];
}

// Educational baseline speed: 10^10 guesses/sec (illustrative offline fast-hash benchmark)
const ILLUSTRATIVE_GPS = 1e10;

export function buildRedactedReport(analysis: AnalysisResult): RedactedReportSummary {
  const effectiveGuesses = analysis.effectiveEntropyBits > 0 ? Math.pow(2, analysis.effectiveEntropyBits) : 0;
  const illustrativeSeconds = effectiveGuesses / ILLUSTRATIVE_GPS;

  const hasCommonOrDict = analysis.findings.some(
    (f) => f.type === 'common-password' || f.type === 'dictionary' || f.type === 'leetspeak'
  );
  const hasPattern = analysis.findings.some(
    (f) =>
      f.type === 'sequence' ||
      f.type === 'keyboard-walk' ||
      f.type === 'repetition' ||
      f.type === 'repeat-segment' ||
      f.type === 'date-year' ||
      f.type === 'predictable-structure'
  );

  return {
    generatedAt: new Date().toISOString(),
    specimenCode: analysis.specimenCode,
    score: analysis.score,
    classification: analysis.classification,
    length: analysis.length,
    composition: {
      upper: analysis.composition.upper,
      lower: analysis.composition.lower,
      digit: analysis.composition.digit,
      symbol: analysis.composition.symbol,
      uniqueCount: analysis.composition.uniqueCount,
      diversityPct: Math.round(analysis.composition.diversityRatio * 100),
      poolSize: analysis.composition.poolSize,
    },
    entropy: {
      rawBits: analysis.rawEntropyBits,
      shannonBits: Math.round(analysis.shannonEntropyBits * 10) / 10,
      effectiveBits: analysis.effectiveEntropyBits,
    },
    attackObservations: {
      hypotheticalKeyspace: formatGuessSpace(analysis.rawEntropyBits),
      illustrativeBruteEstimate:
        analysis.length === 0 ? 'N/A' : formatEducationalDuration(illustrativeSeconds),
      dictionaryExposure: hasCommonOrDict
        ? 'Elevated — dictionary or substituted word patterns were flagged.'
        : 'Low — no exact dictionary words from the local educational lexicon matched.',
      patternExposure: hasPattern
        ? 'Elevated — predictable sequences, walks, dates, repetitions, or templates detected.'
        : 'Low — no major structural pattern weaknesses identified.',
    },
    // STRICT PRIVACY: Only safeDescription is included; the entered password is NEVER exported.
    findings: analysis.findings.map((f) => ({
      severity: f.severity.toUpperCase(),
      title: f.title,
      summary: f.safeDescription,
    })),
    strengths: analysis.strengths.map((s) => ({
      title: s.title,
      impact: s.impact,
    })),
    recommendations: analysis.suggestions,
  };
}

export function formatReportAsText(report: RedactedReportSummary): string {
  const lines: string[] = [
    '====================================================================',
    '  PASSPECT — SECURITY & FORENSIC EXAMINATION REPORT',
    '  Tagline: Dissect. Detect. Defend.',
    '====================================================================',
    `Generated:     ${new Date(report.generatedAt).toUTCString()}`,
    `Specimen ID:   ${report.specimenCode}`,
    'Privacy Note:  100% browser-local analysis. NO password value is',
    '               recorded, transmitted, or included in this report.',
    '--------------------------------------------------------------------',
    '',
    '1. OVERALL ASSESSMENT',
    `   Strength Score:      ${report.score} / 100`,
    `   Classification:      ${report.classification}`,
    `   Specimen Length:     ${report.length} characters`,
    '',
    '2. CHARACTER COMPOSITION',
    `   Uppercase Letters:   ${report.composition.upper}`,
    `   Lowercase Letters:   ${report.composition.lower}`,
    `   Numbers:             ${report.composition.digit}`,
    `   Special Characters:  ${report.composition.symbol}`,
    `   Unique Characters:   ${report.composition.uniqueCount} (${report.composition.diversityPct}% diversity)`,
    `   Active Pool Size:    ~${report.composition.poolSize} symbols/position`,
    '',
    '3. ENTROPY ESTIMATES',
    `   Theoretical Pool:    ${report.entropy.rawBits} bits (upper bound)`,
    `   Shannon Diversity:   ${report.entropy.shannonBits} bits`,
    `   Effective Forensic:  ${report.entropy.effectiveBits} bits (pattern-adjusted)`,
    '',
    '4. ILLUSTRATIVE ATTACK SIMULATION OBSERVATIONS',
    `   Raw Keyspace:        ~${report.attackObservations.hypotheticalKeyspace} combinations`,
    `   Illustrative Time:   ${report.attackObservations.illustrativeBruteEstimate}`,
    '   (Educational model at 10^10 guesses/sec; NOT a guaranteed real-world time)',
    `   Dictionary Exposure: ${report.attackObservations.dictionaryExposure}`,
    `   Pattern Exposure:    ${report.attackObservations.patternExposure}`,
    '',
    '5. IDENTIFIED WEAKNESSES (REDACTED)',
  ];

  if (report.findings.length === 0) {
    lines.push('   - No major predictable weaknesses flagged by local rules.');
  } else {
    for (const f of report.findings) {
      lines.push(`   - [${f.severity}] ${f.title}: ${f.summary}`);
    }
  }

  lines.push('');
  lines.push('6. DETECTED STRENGTHS');
  if (report.strengths.length === 0) {
    lines.push('   - Increase length and diversity to establish defensive strengths.');
  } else {
    for (const s of report.strengths) {
      lines.push(`   - ${s.title} (${s.impact})`);
    }
  }

  lines.push('');
  lines.push('7. PERSONALIZED RECOMMENDATIONS');
  for (const r of report.recommendations) {
    lines.push(`   - ${r}`);
  }

  lines.push('');
  lines.push('====================================================================');
  lines.push('  End of Report — Generated Locally by PASSPECT');
  lines.push('  Reminder: Never reuse passwords and enable MFA where supported.');
  lines.push('====================================================================');

  return lines.join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function printReportHtml(report: RedactedReportSummary): void {
  const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (ch) => {
      const map: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };
      return map[ch];
    });

  const win = window.open('', '_blank', 'width=840,height=900');
  if (!win) return;

  const findingsHtml =
    report.findings.length === 0
      ? '<li>No major predictable weaknesses flagged by local forensic checks.</li>'
      : report.findings
          .map(
            (f) =>
              `<li><strong>[${escapeHtml(f.severity)}] ${escapeHtml(f.title)}</strong> — ${escapeHtml(f.summary)}</li>`
          )
          .join('');

  const strengthsHtml =
    report.strengths.length === 0
      ? '<li>Add length and unpredictability to build defensive strengths.</li>'
      : report.strengths
          .map((s) => `<li><strong>${escapeHtml(s.title)}</strong> (${escapeHtml(s.impact)})</li>`)
          .join('');

  const recsHtml = report.recommendations.map((r) => `<li>${escapeHtml(r)}</li>`).join('');

  win.document.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>PASSPECT Forensic Report — ${escapeHtml(report.specimenCode)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 36px; line-height: 1.5; }
    header { border-bottom: 2px solid #0f766e; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { margin: 0; font-size: 24px; letter-spacing: 0.08em; color: #0f172a; }
    .tag { font-size: 12px; color: #0f766e; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
    .privacy { background: #f0fdfa; border: 1px solid #99f6e4; color: #115e59; padding: 10px 14px; border-radius: 6px; font-size: 12.5px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 22px; }
    .stat { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; }
    .stat .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; }
    .stat .value { font-size: 22px; font-weight: 700; margin-top: 4px; }
    h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; color: #0f766e; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 22px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    th, td { text-align: left; padding: 6px 10px; border-bottom: 1px solid #e2e8f0; }
    ul { padding-left: 18px; font-size: 13.5px; }
    li { margin-bottom: 6px; }
    footer { margin-top: 32px; font-size: 11.5px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>PASSPECT</h1>
      <div class="tag">Dissect. Detect. Defend. — Security &amp; Forensic Report</div>
    </div>
    <div style="text-align:right; font-size:12px; color:#475569;">
      <div><strong>Specimen:</strong> ${escapeHtml(report.specimenCode)}</div>
      <div>${escapeHtml(new Date(report.generatedAt).toUTCString())}</div>
    </div>
  </header>
  <div class="privacy">
    <strong>Zero-Transmission Privacy Verified:</strong> This report was compiled exclusively in browser memory.
    The entered password value and literal matched fragments are intentionally omitted.
  </div>
  <div class="grid">
    <div class="stat"><div class="label">Strength Score</div><div class="value">${report.score} / 100</div></div>
    <div class="stat"><div class="label">Classification</div><div class="value">${escapeHtml(report.classification)}</div></div>
    <div class="stat"><div class="label">Effective Entropy</div><div class="value">${report.entropy.effectiveBits} bits</div></div>
  </div>
  <h2>Composition &amp; Entropy</h2>
  <table>
    <tr><th>Metric</th><th>Value</th><th>Metric</th><th>Value</th></tr>
    <tr><td>Length</td><td>${report.length} characters</td><td>Unique Characters</td><td>${report.composition.uniqueCount} (${report.composition.diversityPct}%)</td></tr>
    <tr><td>Uppercase / Lowercase</td><td>${report.composition.upper} / ${report.composition.lower}</td><td>Digits / Symbols</td><td>${report.composition.digit} / ${report.composition.symbol}</td></tr>
    <tr><td>Theoretical Pool</td><td>${report.entropy.rawBits} bits</td><td>Shannon Estimate</td><td>${report.entropy.shannonBits} bits</td></tr>
  </table>
  <h2>Illustrative Attack Observations</h2>
  <ul>
    <li><strong>Hypothetical Brute-Force Keyspace:</strong> ~${escapeHtml(report.attackObservations.hypotheticalKeyspace)} combinations (illustrative estimate: ${escapeHtml(report.attackObservations.illustrativeBruteEstimate)} at 10^10 guesses/sec — educational model only).</li>
    <li><strong>Dictionary Exposure:</strong> ${escapeHtml(report.attackObservations.dictionaryExposure)}</li>
    <li><strong>Pattern Exposure:</strong> ${escapeHtml(report.attackObservations.patternExposure)}</li>
  </ul>
  <h2>Identified Weaknesses (Redacted)</h2>
  <ul>${findingsHtml}</ul>
  <h2>Detected Strengths</h2>
  <ul>${strengthsHtml}</ul>
  <h2>Recommendations</h2>
  <ul>${recsHtml}</ul>
  <footer>Generated locally by PASSPECT. Never reuse passwords across critical accounts and enable multi-factor authentication (MFA).</footer>
</body>
</html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
}
