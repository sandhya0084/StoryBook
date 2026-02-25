// mock.js — in-memory data for frontend preview without a backend
// Used automatically when VITE_USE_MOCK=true or backend is unreachable

let users = [
  { id: 1, email: 'demo@example.com', username: 'demo', password: 'Password1' },
];

let stories = [
  {
    id: 1, user_id: 1, title: 'The Lantern Keeper',
    content: `The old man had kept the lighthouse for forty years, through storms that swallowed ships whole and nights so clear you could trace the constellations with your finger.\n\nEvery evening he would climb the spiral staircase, his knees creaking in counterpoint to the iron steps, and light the great lamp. It was a ritual older than memory.`,
    is_published: 1,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 2, user_id: 1, title: 'Maps of Nowhere',
    content: `She collected maps of places that no longer existed — cities swallowed by the sea, kingdoms dissolved by time, rivers that had found new courses and abandoned their old names.\n\nEach one was a ghost, she said. A memory of how the world once understood itself.`,
    is_published: 0,
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 3, user_id: 1, title: 'The Last Cartographer',
    content: `No one draws maps by hand anymore. The satellites have seen everything, catalogued every road, every rooftop, every bend of every river.\n\nBut Mira still worked with ink and vellum. She was mapping the things satellites couldn't see.`,
    is_published: 1,
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

let nextStoryId = 4;
let currentUserId = null;

function delay(ms = 400) {
  return new Promise(r => setTimeout(r, ms));
}

export const mockApi = {
  async register({ email, username, password }) {
    await delay();
    if (!email || !username || !password) throw { response: { data: { error: 'All fields required.' } } };
    if (password.length < 8) throw { response: { data: { error: 'Password must be at least 8 characters.' } } };
    if (users.find(u => u.email === email)) throw { response: { data: { error: 'Email already taken.' } } };
    if (users.find(u => u.username === username)) throw { response: { data: { error: 'Username already taken.' } } };
    const newUser = { id: users.length + 1, email, username, password };
    users.push(newUser);
    stories.push({
      id: nextStoryId++, user_id: newUser.id, title: 'My First Story',
      content: 'Begin your story here...',
      is_published: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    currentUserId = newUser.id;
    return { accessToken: 'mock-token', refreshToken: 'mock-refresh', username };
  },

  async login({ email, password }) {
    await delay();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) throw { response: { data: { error: 'Invalid email or password.' } } };
    currentUserId = user.id;
    return { accessToken: 'mock-token', refreshToken: 'mock-refresh', username: user.username };
  },

  async logout() { await delay(100); currentUserId = null; },

  async getStories() {
    await delay();
    return stories
      .filter(s => s.user_id === currentUserId)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  },

  async getStory(id) {
    await delay(200);
    const s = stories.find(s => s.id === Number(id) && s.user_id === currentUserId);
    if (!s) throw { response: { data: { error: 'Story not found.' } } };
    return s;
  },

  async createStory({ title, content, is_published }) {
    await delay();
    const story = {
      id: nextStoryId++, user_id: currentUserId, title, content,
      is_published: is_published ? 1 : 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    stories.push(story);
    return story;
  },

  async updateStory(id, { title, content, is_published }) {
    await delay();
    const idx = stories.findIndex(s => s.id === Number(id) && s.user_id === currentUserId);
    if (idx === -1) throw { response: { data: { error: 'Story not found.' } } };
    stories[idx] = { ...stories[idx], title, content, is_published: is_published ? 1 : 0, updated_at: new Date().toISOString() };
    return { message: 'Story updated.' };
  },

  async deleteStory(id) {
    await delay();
    stories = stories.filter(s => !(s.id === Number(id) && s.user_id === currentUserId));
    return { message: 'Story deleted.' };
  },
};
