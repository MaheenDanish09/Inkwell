export const CATEGORIES = ['Technology', 'Design', 'Lifestyle', 'Tutorials', 'Business'];
export const FILTERS = ['All', ...CATEGORIES];

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// Gradient shown when a post has no cover image
export const CATEGORY_GRADIENTS = {
  Technology: 'from-moss via-teal-700 to-ink',
  Design: 'from-saffron via-orange-400 to-rose-500',
  Lifestyle: 'from-emerald-300 via-teal-400 to-moss',
  Tutorials: 'from-sky-400 via-indigo-500 to-ink',
  Business: 'from-ink via-slate-700 to-saffron',
};

export const readingTime = (text = '') => Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
