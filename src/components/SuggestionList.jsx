const STYLE = {
  success: { icon: 'bi-trophy', cls: 'sg-success' },
  info: { icon: 'bi-lightbulb', cls: 'sg-info' },
  warning: { icon: 'bi-exclamation-triangle', cls: 'sg-warning' },
  critical: { icon: 'bi-bullseye', cls: 'sg-critical' },
};

/** List of improvement suggestions returned by the backend. */
export default function SuggestionList({ suggestions }) {
  return (
    <div className="glass-card">
      <div className="card-head">
        <h3 className="card-title-sm"><i className="bi bi-stars me-2" />Improvement suggestions</h3>
        <span className="count-pill count-neutral">{suggestions.length}</span>
      </div>
      <div className="d-flex flex-column gap-2">
        {suggestions.map((s, index) => {
          const style = STYLE[s.type] || STYLE.info;
          return (
            <div key={index} className={`suggestion ${style.cls}`}>
              <div className="suggestion-icon"><i className={`bi ${style.icon}`} /></div>
              <div>
                <div className="fw-semibold">{s.title}</div>
                <div className="small text-muted-soft">{s.message}</div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="small text-muted-soft mt-3 mb-0">
        <i className="bi bi-shield-check me-1" />
        Only add skills and experience you genuinely have. Never fabricate experience, certifications or education.
      </p>
    </div>
  );
}
