import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { apiClient, USE_MOCK } from '../api/client';
import { mockApi } from '../api/mock';

function WordCount({ content }) {
  const count = content?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  return <span>{count.toLocaleString()} {count === 1 ? 'word' : 'words'}</span>;
}

function StoryCard({ story, onDelete, index }) {
  const [deleting, setDeleting] = useState(false);
  const date = new Date(story.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const preview = story.content?.slice(0, 120).trim();

  async function handleDelete() {
    if (!window.confirm(`Delete "${story.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    await onDelete(story.id);
  }

  return (
    <article
      className="group relative bg-white rounded-xl border border-stone-200 p-6 hover:border-stone-300 hover:shadow-md transition-all duration-300 animate-fade-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Status pill */}
      <div className="flex items-start justify-between mb-3">
        <span
          className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
          style={story.is_published
            ? { background: '#dcfce7', color: '#166534' }
            : { background: '#fef3c7', color: '#92400e' }
          }
        >
          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: story.is_published ? '#16a34a' : '#d97706' }} />
          {story.is_published ? 'Published' : 'Draft'}
        </span>

        <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Link
            to={`/stories/${story.id}/edit`}
            className="text-xs font-medium text-amber-700 hover:text-amber-900 underline underline-offset-2"
          >
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs font-medium text-red-500 hover:text-red-700 underline underline-offset-2 disabled:opacity-40"
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-stone-800 leading-snug mb-1.5" style={{ fontFamily: 'Playfair Display, serif' }}>
        {story.title}
      </h3>

      {preview && (
        <p className="text-sm text-stone-500 leading-relaxed line-clamp-2 mb-4">
          {preview}{story.content?.length > 120 ? '…' : ''}
        </p>
      )}

      <div className="flex items-center gap-3 text-xs text-stone-400">
        <span>{date}</span>
        <span>·</span>
        <WordCount content={story.content} />
      </div>
    </article>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = USE_MOCK ? mockApi.getStories() : apiClient.get('/api/stories').then(r => r.data);
    fetch
      .then(data => setStories(data))
      .catch(() => setError('Could not load your stories. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    if (USE_MOCK) {
      await mockApi.deleteStory(id);
    } else {
      await apiClient.delete(`/api/stories/${id}`);
    }
    setStories(s => s.filter(story => story.id !== id));
  }

  const published = stories.filter(s => s.is_published);
  const drafts = stories.filter(s => !s.is_published);

  return (
    <div className="min-h-screen" style={{ background: '#faf8f4' }}>
      <Navbar />

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <header className="mb-10 animate-fade-up">
          <h1 className="text-3xl font-bold text-stone-800" style={{ fontFamily: 'Playfair Display, serif' }}>
            Hello, {user?.username} 👋
          </h1>
          <p className="text-stone-500 mt-1 text-sm">
            {stories.length
              ? `You have ${stories.length} ${stories.length === 1 ? 'story' : 'stories'} — ${published.length} published, ${drafts.length} in draft.`
              : 'Your collection is empty. Write your first story.'}
          </p>
        </header>

        {/* Stats row */}
        {stories.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-10 stagger">
            {[
              { label: 'Total Stories', value: stories.length },
              { label: 'Published', value: published.length },
              { label: 'Total Words', value: stories.reduce((acc, s) => acc + (s.content?.trim().split(/\s+/).filter(Boolean).length ?? 0), 0).toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-stone-200 px-5 py-4 animate-fade-up">
                <div className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Playfair Display, serif' }}>{value}</div>
                <div className="text-xs text-stone-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl border border-stone-200 p-6 animate-pulse">
                <div className="h-3 bg-stone-200 rounded w-1/4 mb-3" />
                <div className="h-5 bg-stone-200 rounded w-3/4 mb-2" />
                <div className="h-3 bg-stone-100 rounded w-full mb-1" />
                <div className="h-3 bg-stone-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* Stories grid */}
        {!loading && !error && stories.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {stories.map((story, i) => (
              <StoryCard key={story.id} story={story} onDelete={handleDelete} index={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && stories.length === 0 && (
          <div className="text-center py-24 animate-fade-in">
            <div className="text-5xl mb-4">✍️</div>
            <h2 className="text-xl font-semibold text-stone-600 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
              No stories yet
            </h2>
            <p className="text-stone-400 text-sm mb-6">Every great collection begins with a single story.</p>
            <Link
              to="/stories/new"
              className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-200"
              style={{ background: '#1a1410', color: '#faf8f4' }}
            >
              Write your first story →
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
