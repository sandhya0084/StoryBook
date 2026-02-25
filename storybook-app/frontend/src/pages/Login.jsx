import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!form.email) e.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address.';
    if (!form.password) e.password = 'Password is required.';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }
    setErrors({});
    setServerError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err?.response?.data?.error ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#faf8f4' }}>
      {/* Left panel — decorative */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-12 relative overflow-hidden"
        style={{ background: '#1a1410', color: '#faf8f4' }}
      >
        {/* Decorative lines */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 39px, #d4c5a9 39px, #d4c5a9 40px)',
        }} />

        <div className="relative z-10">
          <div className="text-3xl mb-3">📖</div>
          <h1 className="text-3xl font-bold leading-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
            Storybook
          </h1>
          <p className="text-stone-400 mt-2 text-sm">Where your stories live.</p>
        </div>

        <blockquote className="relative z-10">
          <p className="text-lg italic leading-relaxed" style={{ fontFamily: 'Playfair Display, serif', color: '#d4c5a9' }}>
            "There is no greater agony than bearing an untold story inside you."
          </p>
          <footer className="mt-3 text-stone-500 text-xs">— Maya Angelou</footer>
        </blockquote>

        <div className="relative z-10 text-stone-600 text-xs">
          Every great story begins with a single word.
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold" style={{ fontFamily: 'Playfair Display, serif', color: '#1a1410' }}>
              Welcome back
            </h2>
            <p className="text-stone-500 text-sm mt-1">Sign in to continue your stories.</p>
          </div>

          {serverError && (
            <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 animate-fade-in">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-medium uppercase tracking-wider text-stone-500 mb-1.5">
                Email
              </label>
              <input
                id="email" type="email" autoComplete="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-err' : undefined}
                placeholder="you@example.com"
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition-all placeholder:text-stone-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                style={{ borderColor: errors.email ? '#ef4444' : '#d6d3d1' }}
              />
              {errors.email && <p id="email-err" className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wider text-stone-500 mb-1.5">
                Password
              </label>
              <input
                id="password" type="password" autoComplete="current-password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'pass-err' : undefined}
                placeholder="••••••••"
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition-all placeholder:text-stone-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                style={{ borderColor: errors.password ? '#ef4444' : '#d6d3d1' }}
              />
              {errors.password && <p id="pass-err" className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: '#1a1410', color: '#faf8f4' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#8b6914'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#1a1410'; }}
            >
              {loading ? 'Signing in…' : 'Sign in →'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-500">
            No account?{' '}
            <Link to="/register" className="font-medium text-amber-700 hover:text-amber-900 underline underline-offset-2">
              Create one
            </Link>
          </p>

          {/* Demo hint */}
          <div className="mt-8 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-xs text-stone-500">
            <strong className="text-stone-700">Demo mode:</strong> Enter any email + password (min 8 chars) to explore the app with sample stories.
          </div>
        </div>
      </div>
    </div>
  );
}
