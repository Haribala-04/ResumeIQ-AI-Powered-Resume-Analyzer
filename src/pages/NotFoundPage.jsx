import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container py-5 text-center">
      <h1 className="display-4 gradient-text fw-bold">404</h1>
      <p className="text-muted-soft">This page doesn't exist.</p>
      <Link to="/" className="btn btn-gradient">Go home</Link>
    </div>
  );
}
