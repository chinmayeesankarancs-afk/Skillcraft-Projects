import { StrengthLabel } from '../engine/analyzer';

interface ScoreGaugeProps {
  score: number;
  classification: StrengthLabel;
  hasInput: boolean;
  size?: number;
}

export function getStrengthColor(score: number, hasInput = true): string {
  if (!hasInput) return '#64748b';
  if (score >= 85) return '#34d399';
  if (score >= 70) return '#2dd4bf';
  if (score >= 40) return '#fbbf24';
  return '#f87171';
}

export function getStrengthBadgeClass(classification: StrengthLabel, hasInput = true): string {
  if (!hasInput) return 'badge-muted';
  if (classification === 'Excellent') return 'badge-green';
  if (classification === 'Strong') return 'badge-teal';
  if (classification === 'Moderate') return 'badge-amber';
  return 'badge-coral';
}

export function ScoreGauge({ score, classification, hasInput, size = 186 }: ScoreGaugeProps) {
  const stroke = 11;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = hasInput ? Math.max(0, Math.min(100, score)) : 0;
  const offset = circumference * (1 - clamped / 100);
  const color = getStrengthColor(score, hasInput);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={
          hasInput
            ? `Password strength score ${score} out of 100, classified as ${classification}`
            : 'No password entered yet; score pending'
        }
      >
        {/* Outer tick ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius + 6}
          fill="none"
          stroke="rgba(148, 180, 204, 0.14)"
          strokeWidth="1"
          strokeDasharray="2 7"
        />
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(7, 15, 25, 0.65)"
          stroke="rgba(148, 180, 204, 0.15)"
          strokeWidth={stroke}
        />
        {/* Active Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: 'stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1), stroke 220ms ease',
            filter: hasInput ? `drop-shadow(0 0 8px ${color}55)` : 'none',
          }}
        />
        <text
          x={size / 2}
          y={size / 2 - 4}
          textAnchor="middle"
          fill="#edf5fa"
          fontSize={size * 0.25}
          fontWeight="750"
          fontFamily="var(--font-mono)"
        >
          {hasInput ? score : '--'}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 19}
          textAnchor="middle"
          fill="#7f97ae"
          fontSize="11"
          letterSpacing="1.6"
          fontFamily="var(--font-mono)"
        >
          {hasInput ? 'OF 100 PTS' : 'AWAITING'}
        </text>
      </svg>
      <span className={`badge ${getStrengthBadgeClass(classification, hasInput)}`}>
        {hasInput ? classification : 'No Specimen'}
      </span>
    </div>
  );
}
