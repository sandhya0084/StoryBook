import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6" style={{ background: '#faf8f4' }}>
      <div className="animate-fade-up">
        <p className="text-7xl mb-6" style={{ fontFamily: 'Playfair Display, serif', color: '#d4c5a9' }}>404</p>
        <h1 className="text-2xl font-semibold text-stone-700 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
          Page not found
        </h1>
        <p className="text-stone-500 text-sm mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/dashboard"
          className="rounded-full px-6 py-2.5 text-sm font-semibold transition-colors"
          style={{ background: '#1a1410', color: '#faf8f4' }}
        >
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
