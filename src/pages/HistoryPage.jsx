import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { scoreLevel } from '../components/ScoreRing.jsx';
import { PageLoader } from '../components/Loader.jsx';
import { useToast } from '../components/Toast.jsx';
import { deleteAnalysis, getErrorMessage, getHistory } from '../services/api.js';

/** List of previous analyses with view/delete actions. */
export default function HistoryPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  function load() {
    setError(null);
    getHistory().then(setItems).catch((err) => setError(getErrorMessage(err)));
  }

  useEffect(load, []);

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await deleteAnalysis(id);
      setItems((list) => list.filter((i) => i.id !== id));
      toast.success('Analysis deleted.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  return (
    <div className="container py-4 py-lg-5 fade-in">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <div className="eyebrow mb-2"><i className="bi bi-clock-history me-1" />History</div>
          <h1 className="page-title mb-0">Previous analyses</h1>
        </div>
        <Link to="/" className="btn btn-gradient"><i className="bi bi-plus-lg me-1" />New analysis</Link>
      </div>

      {error && (
        <div className="glass-card text-center py-5">
          <i className="bi bi-wifi-off display-6 text-muted-soft" />
          <p className="mt-3">{error}</p>
          <button className="btn btn-ghost" onClick={load}>Retry</button>
        </div>
      )}

      {!error && items === null && <PageLoader text="Loading history…" />}

      {!error && items?.length === 0 && (
        <div className="glass-card text-center py-5">
          <i className="bi bi-inbox display-5 text-muted-soft" />
          <h2 className="h5 mt-3">No analyses yet</h2>
          <p className="text-muted-soft">Run your first analysis to see it here.</p>
          <Link to="/" className="btn btn-gradient">Analyze a resume</Link>
        </div>
      )}

      {!error && items?.length > 0 && (
        <div className="d-flex flex-column gap-3" data-testid="history-list">
          {items.map((item) => {
            const level = scoreLevel(item.matchPercentage);
            return (
              <div key={item.id} className="history-row glass-card">
                <div className={`history-score level-${level.key}`}>
                  {item.matchPercentage === null ? 'N/A' : `${Math.round(item.matchPercentage)}%`}
                </div>
                <div className="flex-grow-1 overflow-hidden">
                  <div className="fw-semibold text-truncate">
                    <i className="bi bi-file-earmark-pdf text-danger me-1" />{item.resumeFilename}
                  </div>
                  <div className="small text-muted-soft text-truncate">{item.jobDescriptionPreview}</div>
                  <div className="small text-muted-soft mt-1">
                    <i className="bi bi-calendar3 me-1" />{new Date(item.createdAt).toLocaleString()}
                    <span className="mx-2">·</span>
                    {item.matchingSkillCount}/{item.requiredSkillCount} skills matched
                  </div>
                </div>
                <div className="d-flex gap-2 flex-shrink-0">
                  {confirmId === item.id ? (
                    <>
                      <button className="btn btn-danger btn-sm" disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}>
                        {deletingId === item.id ? 'Deleting…' : 'Confirm'}
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setConfirmId(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/analysis/${item.id}`)}>
                        <i className="bi bi-eye me-1" />View
                      </button>
                      <button className="btn btn-ghost-danger btn-sm" onClick={() => setConfirmId(item.id)} aria-label="Delete">
                        <i className="bi bi-trash3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
