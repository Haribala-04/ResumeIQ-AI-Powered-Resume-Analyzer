import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileDropzone from '../components/FileDropzone.jsx';
import { AnalyzingOverlay } from '../components/Loader.jsx';
import { useToast } from '../components/Toast.jsx';
import { analyzeResume, getErrorMessage } from '../services/api.js';

const MAX_JD_LENGTH = 15000;

const SAMPLE_JD = `Junior Java Full-Stack Developer

We are looking for a motivated Java developer to join our team.
Requirements:
- Strong knowledge of Java and OOP
- Experience with Spring Boot and building REST APIs
- Frontend skills: React, JavaScript, HTML, CSS
- Database: MySQL / SQL
- Familiar with Git, Docker and basic AWS
- Understanding of Data Structures and Algorithms`;

/** Landing page: intro + upload form. */
export default function HomePage({ resumeFile, setResumeFile }) {
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const toast = useToast();

  function validate() {
    const next = {};
    if (!resumeFile) next.file = 'Please upload your resume (PDF).';
    if (!jobDescription.trim()) next.jd = 'Please paste a job description.';
    else if (jobDescription.length > MAX_JD_LENGTH) next.jd = `Job description is too long (max ${MAX_JD_LENGTH.toLocaleString()} characters).`;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await analyzeResume(resumeFile, jobDescription.trim());
      toast.success('Analysis complete!');
      navigate(`/analysis/${result.id}`, { state: { analysis: result } });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {loading && <AnalyzingOverlay />}
      <section className="hero">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5">
              <span className="eyebrow"><i className="bi bi-stars me-1" />Resume × Job match analysis</span>
              <h1 className="hero-title">
                See how well your resume <span className="gradient-text">fits the job</span>
              </h1>
              <p className="hero-sub">
                Upload your PDF resume, paste a job description and get an instant skill match score,
                your missing skills and practical suggestions — in seconds.
              </p>
              <ul className="feature-list">
                <li><i className="bi bi-speedometer2" />Skill-overlap match score</li>
                <li><i className="bi bi-puzzle" />Matching &amp; missing skills</li>
                <li><i className="bi bi-lightbulb" />Honest improvement tips</li>
                <li><i className="bi bi-shield-lock" />Your PDF is never stored</li>
              </ul>
            </div>

            <div className="col-lg-7">
              <form className="glass-card form-card" onSubmit={handleSubmit} noValidate>
                <div className="step-label"><span className="step-num">1</span>Upload resume</div>
                <FileDropzone
                  file={resumeFile}
                  onFileSelected={(f) => { setResumeFile(f); setErrors((e) => ({ ...e, file: undefined })); }}
                  onError={(msg) => toast.error(msg)}
                />
                {errors.file && <div className="field-error"><i className="bi bi-exclamation-circle me-1" />{errors.file}</div>}

                <div className="d-flex justify-content-between align-items-center mt-4">
                  <div className="step-label mb-0"><span className="step-num">2</span>Paste job description</div>
                  <button type="button" className="btn btn-link btn-sm link-accent p-0" onClick={() => { setJobDescription(SAMPLE_JD); setErrors((er) => ({ ...er, jd: undefined })); }}>
                    Use sample
                  </button>
                </div>
                <textarea
                  className={`form-control jd-input mt-2 ${errors.jd ? 'is-invalid' : ''}`}
                  rows={9}
                  placeholder="Paste the full job description here…"
                  value={jobDescription}
                  onChange={(e) => { setJobDescription(e.target.value); setErrors((er) => ({ ...er, jd: undefined })); }}
                  data-testid="jd-input"
                />
                <div className="d-flex justify-content-between mt-1">
                  <span>{errors.jd && <span className="field-error m-0"><i className="bi bi-exclamation-circle me-1" />{errors.jd}</span>}</span>
                  <span className={`small ${jobDescription.length > MAX_JD_LENGTH ? 'text-danger' : 'text-muted-soft'}`}>
                    {jobDescription.length.toLocaleString()} / {MAX_JD_LENGTH.toLocaleString()}
                  </span>
                </div>

                <button type="submit" className="btn btn-gradient w-100 mt-4" disabled={loading}>
                  <i className="bi bi-lightning-charge-fill me-2" />Analyze Resume
                </button>
                {resumeFile && (
                  <p className="small text-muted-soft text-center mt-3 mb-0">
                    Tip: your resume stays selected — paste a different job description to compare.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
