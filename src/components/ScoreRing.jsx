/**
 * Circular progress gauge for the match score (pure SVG, no chart library).
 * score = null means "not applicable" (no skills recognized in the job description).
 */
export function scoreLevel(score) {
  if (score === null || score === undefined) return { label: 'Not applicable', color: '#94a3b8', key: 'na' };
  if (score >= 80) return { label: 'Strong match', color: '#22c55e', key: 'high' };
  if (score >= 50) return { label: 'Moderate match', color: '#f59e0b', key: 'mid' };
  return { label: 'Low match', color: '#ef4444', key: 'low' };
}

export default function ScoreRing({ score, size = 190 }) {
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const value = score ?? 0;
  const offset = circumference - (value / 100) * circumference;
  const level = scoreLevel(score);

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4f7cff" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        <circle
          className="score-ring-progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring-label">
        <div className="score-value" data-testid="score-value">
          {score === null || score === undefined ? 'N/A' : `${Math.round(score)}%`}
        </div>
        <div className="score-caption" style={{ color: level.color }}>{level.label}</div>
      </div>
    </div>
  );
}
