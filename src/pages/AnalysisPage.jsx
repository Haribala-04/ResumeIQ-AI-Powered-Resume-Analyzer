import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ScoreRing, { scoreLevel } from '../components/ScoreRing.jsx';
import SkillCard from '../components/SkillCard.jsx';
import CategoryChart from '../components/CategoryChart.jsx';
import SuggestionList from '../components/SuggestionList.jsx';
import { PageLoader } from '../components/Loader.jsx';
import { getAnalysis, getErrorMessage } from '../services/api.js';

/** Analysis dashboard for one result: /analysis/:id */
export default function AnalysisPage({ hasResume }) {
  const { id } = useParams();
  const location = useLocation();
  const passed = location.state?.analysis;
  const [analysis, setAnalysis] = useState(passed && String(passed.id) === id ? passed : null);
  const [error, setError] = useState(null);
  const [showJd, setShowJd] = useState(false);

  useEffect(() => {
    if (analysis && String(analysis.id) === id) return;
    setAnalysis(null);
    setError(null);
    getAnalysis(id)
      .then(setAnalysis)
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return (
      <div className="container py-5">
        <div className="glass-card text-center py-5">
          <i className="bi bi-emoji-frown display-5 text-muted-soft" />
          <h2 className="h4 mt-3">Could not load this analysis</h2>
          <p className="text-muted-soft">{error}</p>
          <Link to="/history" className="btn btn-gradient">Back to history</Link>
        </div>
      </div>
    );
  }
  if (!analysis) return <div className="container"><PageLoader text="Loading analysis…" /></div>;

  const level = scoreLevel(analysis.matchPercentage);
  const created = new Date(analysis.createdAt).toLocaleString();

  return (
    <div className="container py-4 py-lg-5 fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="eyebrow mb-2"><i className="bi bi-clipboard-data me-1" />Analysis #{analysis.id}</div>
          <h1 className="page-title mb-1 text-break">{analysis.resumeFilename}</h1>
          <div className="text-muted-soft small"><i className="bi bi-calendar3 me-1" />{created}</div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link to="/" className="btn btn-gradient">
            <i className="bi bi-arrow-repeat me-1" />{hasResume ? 'Try another job' : 'New analysis'}
          </Link>
          <Link to="/history" className="btn btn-ghost"><i className="bi bi-clock-history me-1" />History</Link>
        </div>
      </div>

      {/* Score + stats */}
      <div className="row g-4 mb-4">
        <div className="col-lg-5">
          <div className="glass-card h-100 d-flex flex-column flex-sm-row align-items-center gap-4">
            <ScoreRing score={analysis.matchPercentage} />
            <div>
              <h2 className="h5 mb-2">Resume match score</h2>
              <p className={`level-chip level-${level.key}`}>{level.label}</p>
              <p className="small text-muted-soft mb-0" data-testid="score-note">
                <i className="bi bi-info-circle me-1" />{analysis.scoreNote}
              </p>
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="row g-3 h-100">
            <Stat icon="bi-briefcase" label="Required skills" value={analysis.requiredSkills.length} tone="blue" />
            <Stat icon="bi-check2-circle" label="Matched" value={analysis.matchingSkills.length} tone="green" />
            <Stat icon="bi-x-circle" label="Missing" value={analysis.missingSkills.length} tone="red" />
            <Stat icon="bi-person-badge" label="Skills on resume" value={analysis.resumeSkills.length} tone="purple" />
          </div>
        </div>
      </div>

      {/* Matching / missing */}
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <SkillCard title="Matching skills" icon="bi-patch-check" variant="match" skills={analysis.matchingSkills}
            emptyText="None of the required skills were found in your resume." testId="matching-skills" />
        </div>
        <div className="col-md-6">
          <SkillCard title="Missing skills" icon="bi-exclamation-diamond" variant="missing" skills={analysis.missingSkills}
            emptyText="Great — your resume covers every recognized required skill!" testId="missing-skills" />
        </div>
      </div>

      {/* Chart + suggestions */}
      <div className="row g-4 mb-4">
        <div className="col-lg-5">
          <CategoryChart requiredSkills={analysis.requiredSkills} matchingSkills={analysis.matchingSkills}
            skillCategories={analysis.skillCategories} />
        </div>
        <div className="col-lg-7">
          <SuggestionList suggestions={analysis.suggestions} />
        </div>
      </div>

      {/* All skills */}
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <SkillCard title="Skills found in resume" icon="bi-person-lines-fill" skills={analysis.resumeSkills}
            emptyText="No known technical skills detected in the resume." />
        </div>
        <div className="col-md-6">
          <SkillCard title="Skills required by job" icon="bi-list-check" skills={analysis.requiredSkills}
            emptyText="No known technical skills detected in the job description." />
        </div>
      </div>

      {/* Job description */}
      <div className="glass-card">
        <button className="btn btn-link link-accent p-0 text-decoration-none" onClick={() => setShowJd((v) => !v)}>
          <i className={`bi ${showJd ? 'bi-chevron-up' : 'bi-chevron-down'} me-1`} />
          {showJd ? 'Hide' : 'Show'} job description
        </button>
        {showJd && <pre className="jd-preview mt-3 mb-0">{analysis.jobDescription}</pre>}
      </div>
    </div>
  );
}

function Stat({ icon, label, value, tone }) {
  return (
    <div className="col-6">
      <div className={`stat-card stat-${tone}`}>
        <div className="stat-icon"><i className={`bi ${icon}`} /></div>
        <div>
          <div className="stat-value">{value}</div>
          <div className="stat-label">{label}</div>
        </div>
      </div>
    </div>
  );
}
