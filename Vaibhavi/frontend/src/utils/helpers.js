/**
 * Format a date to a human-readable string
 */
export const formatDate = (date, options = {}) => {
  const d = new Date(date);
  const defaults = { year: 'numeric', month: 'long', day: 'numeric' };
  return d.toLocaleDateString('en-US', { ...defaults, ...options });
};

/**
 * Format a date to relative time (e.g., "3 days ago")
 */
export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];
  for (const { label, seconds: s } of intervals) {
    const count = Math.floor(seconds / s);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

/**
 * Truncate text to a given length
 */
export const truncate = (text, length = 120) => {
  if (!text) return '';
  const plain = text.replace(/<[^>]*>/g, '');
  return plain.length > length ? plain.substring(0, length) + '...' : plain;
};

/**
 * Get a category color class
 */
export const getCategoryColor = (category) => {
  const map = {
    Adventure: 'badge-accent',
    Beach: 'badge-warm',
    Mountain: 'badge-primary',
    City: 'badge-primary',
    Culture: 'badge-warm',
    Food: 'badge-accent',
    Budget: 'badge-primary',
    Luxury: 'badge-warm',
    Solo: 'badge-accent',
    Family: 'badge-warm',
    'Road Trip': 'badge-accent',
    Photography: 'badge-primary',
  };
  return map[category] || 'badge-primary';
};

/**
 * Get image URL from path
 */
export const getImageUrl = (path, fallback = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800') => {
  if (!path) return fallback;
  if (path.startsWith('http')) return path;
  return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${path}`;
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

/**
 * Generate a reading progress percentage
 */
export const getReadProgress = (element) => {
  if (!element) return 0;
  const { top, height } = element.getBoundingClientRect();
  const windowHeight = window.innerHeight;
  const progress = ((windowHeight - top) / (height + windowHeight)) * 100;
  return Math.min(100, Math.max(0, progress));
};

/**
 * Debounce a function
 */
export const debounce = (fn, delay = 300) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
};
