/**
 * Horizontal bar chart: for each skill category in the job description,
 * how many required skills you matched vs. are missing. Pure CSS bars.
 */
export default function CategoryChart({ requiredSkills, matchingSkills, skillCategories }) {
  const matched = new Set(matchingSkills);
  const groups = {};
  requiredSkills.forEach((skill) => {
    const category = skillCategories[skill] || 'Other';
    groups[category] = groups[category] || { matched: 0, total: 0 };
    groups[category].total += 1;
    if (matched.has(skill)) groups[category].matched += 1;
  });
  const rows = Object.entries(groups).sort((a, b) => b[1].total - a[1].total);

  return (
    <div className="glass-card h-100">
      <div className="card-head">
        <h3 className="card-title-sm"><i className="bi bi-bar-chart-line me-2" />Coverage by category</h3>
        <div className="legend">
          <span><i className="legend-dot dot-match" />Matched</span>
          <span><i className="legend-dot dot-missing" />Missing</span>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="text-muted-soft small mb-0">No required skills to chart.</p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {rows.map(([category, { matched: m, total }]) => (
            <div key={category}>
              <div className="d-flex justify-content-between small mb-1">
                <span className="fw-medium">{category}</span>
                <span className="text-muted-soft">{m}/{total}</span>
              </div>
              <div className="bar-track">
                <div className="bar-match" style={{ width: `${(m / total) * 100}%` }} />
                <div className="bar-missing" style={{ width: `${((total - m) / total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
