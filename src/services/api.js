import axios from 'axios';

/**
 * All HTTP calls to the Spring Boot backend live in this one file.
 * Components never call axios directly — they call these functions.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 60000,
});

/** Turns any axios error into a friendly message string. */
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (error.request && !error.response) {
    return 'Cannot reach the server. Is the backend running on port 8080?';
  }
  return 'Something went wrong. Please try again.';
}

/** POST /api/resume/analyze (multipart form: file + jobDescription) */
export async function analyzeResume(file, jobDescription) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('jobDescription', jobDescription);
  const { data } = await api.post('/api/resume/analyze', formData);
  return data;
}

/** GET /api/resume/history */
export async function getHistory() {
  const { data } = await api.get('/api/resume/history');
  return data;
}

/** GET /api/resume/history/{id} */
export async function getAnalysis(id) {
  const { data } = await api.get(`/api/resume/history/${id}`);
  return data;
}

/** DELETE /api/resume/history/{id} */
export async function deleteAnalysis(id) {
  await api.delete(`/api/resume/history/${id}`);
}
