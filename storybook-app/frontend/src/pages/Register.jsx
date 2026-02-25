import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!form.email) e.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address.';
    if (!form.username) e.username = 'Username is required.';
    else if (form.username.length < 3) e.username = 'Username must be at least 3 characters.';
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) e.username = 'Letters, numbers, and underscores only.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 8) e.password = 'At least 8 characters required.';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password))
      e.password = 'Include uppercase, lowercase, and a number.';
    return e;
  }

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^a-zA-Z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', '#ef4444', '#f97316', '#eab308', '#22c55e'][strength];

  async function handleSubmit(e) {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }
    setErrors({});
    setServerError('');
    setLoading(true);
    try {
      await register(form.email, form.username, form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err?.response?.data?.error ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8" style={{ background: '#faf8f4' }}>
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 text-center">
          <div className="text-4xl mb-3">📖</div>
          <h2 className="text-2xl font-semibold" style={{ fontFamily: 'Playfair Display, serif', color: '#1a1410' }}>
            Start your story
          </h2>
          <p className="text-stone-500 text-sm mt-1">Create your free Storybook account.</p>
        </div>

        {serverError && (
          <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {[
            { id: 'email', label: 'Email', type: 'email', autocomplete: 'email', placeholder: 'you@example.com' },
            { id: 'username', label: 'Username', type: 'text', autocomplete: 'username', placeholder: 'your_handle' },
          ].map(({ id, label, type, autocomplete, placeholder }) => (
            <div key={id}>
              <label htmlFor={id} className="block text-xs font-medium uppercase tracking-wider text-stone-500 mb-1.5">
                {label}
              </label>
              <input
                id={id} type={type} autoComplete={autocomplete}
                value={form[id]}
                onChange={e => setForm(f => ({ ...f, [id]: e.target.value }))}
                aria-invalid={!!errors[id]}
                placeholder={placeholder}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition-all placeholder:text-stone-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent"
                style={{ borderColor: errors[id] ? '#ef4444' : '#d6d3d1' }}
              />
              {errors[id] && <p className="mt-1 text-xs text-red-600">{errors[id]}</p>}
            </div>
          ))}

          <div>
            <label htmlFor="password" className="block text-xs font-medium uppercase tracking-wider text-stone-500 mb-1.5">
              Password
            </label>
            <input
              id="password" type="password" autoComplete="new-password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              aria-invalid={!!errors.password}
              placeholder="Min 8 chars, uppercase & number"
              className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition-all placeholder:text-stone-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              style={{ borderColor: errors.password ? '#ef4444' : '#d6d3d1' }}
            />
            {form.password && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex gap-1 flex-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{ background: i <= strength ? strengthColor : '#e7e5e4' }} />
                  ))}
                </div>
                <span className="text-xs font-medium" style={{ color: strengthColor }}>{strengthLabel}</span>
              </div>
            )}
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            style={{ background: '#1a1410', color: '#faf8f4' }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#8b6914'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#1a1410'; }}
          >
            {loading ? 'Creating account…' : 'Create account →'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-amber-700 hover:text-amber-900 underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
