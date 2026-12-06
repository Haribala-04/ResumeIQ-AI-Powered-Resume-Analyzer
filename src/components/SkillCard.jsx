/**
 * Card that shows a list of skills as badges.
 * variant: "match" (green), "missing" (red), "neutral" (blue)
 */
export default function SkillCard({ title, icon, skills, variant = 'neutral', emptyText, testId }) {
  return (
    <div className="glass-card h-100" data-testid={testId}>
      <div className="card-head">
        <h3 className="card-title-sm"><i className={`bi ${icon} me-2`} />{title}</h3>
        <span className={`count-pill count-${variant}`}>{skills.length}</span>
      </div>
      {skills.length === 0 ? (
        <p className="text-muted-soft small mb-0">{emptyText}</p>
      ) : (
        <div className="d-flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span key={skill} className={`skill-badge skill-${variant}`}>
              {variant === 'match' && <i className="bi bi-check2 me-1" />}
              {variant === 'missing' && <i className="bi bi-x me-1" />}
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
