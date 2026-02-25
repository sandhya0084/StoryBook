import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="border-b border-stone-200 bg-[#faf8f4]/90 backdrop-blur-sm sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <span className="text-2xl" style={{ fontFamily: 'Playfair Display, serif' }}>📖</span>
          <span className="text-xl font-semibold tracking-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#1a1410' }}>
            Storybook
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            to="/stories/new"
            className="flex items-center gap-1.5 text-sm font-medium px-4 py-1.5 rounded-full border border-stone-300 text-stone-700 hover:border-stone-500 hover:text-stone-900 transition-all duration-200"
          >
            <span>+</span> New Story
          </Link>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center">
              <span className="text-xs font-semibold text-amber-800">
                {user?.username?.[0]?.toUpperCase()}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-stone-500 hover:text-red-600 transition-colors"
            >
              Sign out
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
