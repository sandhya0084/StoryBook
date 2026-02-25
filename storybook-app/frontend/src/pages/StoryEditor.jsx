import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { apiClient, USE_MOCK } from '../api/client';
import { mockApi } from '../api/mock';

function useWordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function StoryEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: '', content: '', is_published: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);
  const wordCount = useWordCount(form.content);
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  useEffect(() => {
    if (!isEdit) return;
    const fetch = USE_MOCK
      ? mockApi.getStory(id)
      : apiClient.get(`/api/stories/${id}`).then(r => r.data);
    fetch
      .then(data => setForm({ title: data.title, content: data.content, is_published: !!data.is_published }))
      .catch(() => navigate('/dashboard'))
      .finally(() => setFetching(false));
  }, [id, isEdit, navigate]);

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = 'Please give your story a title.';
    if (!form.content.trim()) e.content = 'Your story needs some content.';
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
      if (isEdit) {
        if (USE_MOCK) await mockApi.updateStory(id, form);
        else await apiClient.put(`/api/stories/${id}`, form);
      } else {
        if (USE_MOCK) await mockApi.createStory(form);
        else await apiClient.post('/api/stories', form);
      }
      setSaved(true);
      setTimeout(() => navigate('/dashboard'), 600);
    } catch (err) {
      setServerError(err?.response?.data?.error ?? 'Could not save. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#faf8f4' }}>
        <div className="text-stone-400 text-sm animate-pulse">Loading story…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#faf8f4' }}>
      {/* Minimal top bar */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#faf8f4]/90 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 transition-colors"
          >
            ← Back
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-xs text-stone-400">
              {wordCount.toLocaleString()} words · {readingTime} min read
            </span>

            <label className="flex items-center gap-1.5 text-xs text-stone-600 cursor-pointer select-none">
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={form.is_published}
                  onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
                />
                <div className="w-8 h-4 rounded-full border border-stone-300 peer-checked:border-amber-500 transition-colors"
                  style={{ background: form.is_published ? '#d97706' : '#f5f5f4' }} />
                <div className="absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white border border-stone-300 transition-transform duration-200 peer-checked:translate-x-4" />
              </div>
              Publish
            </label>

            <button
              onClick={handleSubmit}
              disabled={loading || saved}
              className="rounded-lg px-4 py-1.5 text-sm font-semibold transition-all duration-200 disabled:opacity-60"
              style={{ background: saved ? '#16a34a' : '#1a1410', color: '#faf8f4' }}
            >
              {saved ? '✓ Saved!' : loading ? 'Saving…' : isEdit ? 'Save changes' : 'Publish story'}
            </button>
          </div>
        </div>
      </header>

      {/* Editor */}
      <main className="max-w-3xl mx-auto px-6 py-12 animate-fade-up">
        {serverError && (
          <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        {/* Title */}
        <div className="mb-2">
          <textarea
            placeholder="Story title…"
            value={form.title}
            onChange={e => {
              setForm(f => ({ ...f, title: e.target.value }));
              e.target.style.height = 'auto';
              e.target.style.height = e.target.scrollHeight + 'px';
            }}
            rows={1}
            style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '2.25rem',
              fontWeight: '700',
              color: '#1a1410',
              lineHeight: '1.25',
              letterSpacing: '-0.01em',
            }}
            className="w-full bg-transparent border-none outline-none resize-none placeholder:text-stone-300"
          />
          {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-stone-200" />
          <span className="text-stone-300 text-lg">✦</span>
          <div className="flex-1 h-px bg-stone-200" />
        </div>

        {/* Content */}
        <div>
          <textarea
            placeholder="Begin your story here…"
            value={form.content}
            onChange={e => {
              setForm(f => ({ ...f, content: e.target.value }));
              e.target.style.height = 'auto';
              e.target.style.height = Math.max(400, e.target.scrollHeight) + 'px';
            }}
            rows={20}
            className="prose-input w-full bg-transparent border-none outline-none resize-none text-stone-700 placeholder:text-stone-300"
            style={{ minHeight: '400px' }}
          />
          {errors.content && <p className="text-xs text-red-600 mt-1">{errors.content}</p>}
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-stone-400">
            <span>{wordCount.toLocaleString()} words</span>
            <span>·</span>
            <span>{readingTime} min read</span>
            <span>·</span>
            <span className={form.is_published ? 'text-green-600 font-medium' : 'text-amber-600 font-medium'}>
              {form.is_published ? '● Published' : '○ Draft'}
            </span>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="text-xs text-stone-400 hover:text-stone-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      </main>
    </div>
  );
}
