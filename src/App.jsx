import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import AnalysisPage from './pages/AnalysisPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

/**
 * Root component: page layout + routes.
 * The selected resume file is kept here so the user can analyze
 * several job descriptions against the same resume without re-uploading.
 */
export default function App() {
  const [resumeFile, setResumeFile] = useState(null);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<HomePage resumeFile={resumeFile} setResumeFile={setResumeFile} />} />
          <Route path="/analysis/:id" element={<AnalysisPage hasResume={!!resumeFile} />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
