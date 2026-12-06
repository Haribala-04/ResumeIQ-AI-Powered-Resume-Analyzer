/** Full-screen overlay shown while the backend analyzes the resume. */
export function AnalyzingOverlay() {
  return (
    <div className="analyzing-overlay" role="alert" aria-busy="true">
      <div className="analyzing-box">
        <div className="pulse-loader"><span /><span /><span /></div>
        <h4 className="mt-3 mb-1">Analyzing your resume…</h4>
        <p className="text-muted-soft small mb-0">Extracting text · detecting skills · calculating match</p>
      </div>
    </div>
  );
}

/** Small inline spinner for page loads. */
export function PageLoader({ text = 'Loading…' }) {
  return (
    <div className="text-center py-5 text-muted-soft">
      <div className="spinner-border text-primary mb-3" role="status" />
      <div>{text}</div>
    </div>
  );
}
