import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiClock, FiEye, FiMapPin } from 'react-icons/fi';
import { getImageUrl, formatDate, truncate } from '../../utils/helpers';
import { useTheme } from '../../context/ThemeContext';

const FALLBACK = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800&q=80';

/* Category accent colors */
const CAT_COLORS = {
  Adventure:   { bg: 'rgba(249,115,22,0.12)',  text: '#F97316' },
  Beach:       { bg: 'rgba(14,165,233,0.12)',  text: '#0EA5E9' },
  Mountain:    { bg: 'rgba(16,185,129,0.12)',  text: '#10B981' },
  City:        { bg: 'rgba(37,99,235,0.12)',   text: '#2563EB' },
  Culture:     { bg: 'rgba(139,92,246,0.12)',  text: '#8B5CF6' },
  Food:        { bg: 'rgba(245,158,11,0.12)',  text: '#F59E0B' },
  Budget:      { bg: 'rgba(16,185,129,0.12)',  text: '#10B981' },
  Luxury:      { bg: 'rgba(217,119,6,0.12)',   text: '#D97706' },
  Solo:        { bg: 'rgba(239,68,68,0.12)',   text: '#EF4444' },
  Family:      { bg: 'rgba(59,130,246,0.12)',  text: '#3B82F6' },
  'Road Trip': { bg: 'rgba(249,115,22,0.12)', text: '#F97316' },
  Photography: { bg: 'rgba(168,85,247,0.12)', text: '#A855F7' },
};

const BlogCard = ({ blog, index = 0 }) => {
  const { isDark } = useTheme();

  if (!blog) return null;

  const { _id, title, excerpt, content, coverImage, category, destination, country, author, likes, readTime, views, createdAt } = blog;

  const coverSrc    = getImageUrl(coverImage, FALLBACK);
  const likesCount  = Array.isArray(likes) ? likes.length : (likes || 0);
  const authorName  = author?.name || 'Anonymous';
  const authorAvatar = author?.avatar ? getImageUrl(author.avatar) : null;
  const snippet     = excerpt || truncate(content, 120);
  const catStyle    = CAT_COLORS[category] || { bg: 'rgba(37,99,235,0.12)', text: '#2563EB' };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="card overflow-hidden group flex flex-col"
      id={`blog-card-${_id}`}
    >
      {/* ── Cover Image ──────────────────────────────────────────────────────── */}
      <Link to={`/blogs/${_id}`} className="block relative overflow-hidden aspect-[4/3] sm:aspect-video w-full">
        <img
          src={coverSrc}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = FALLBACK; }}
        />
        {/* Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Category pill */}
        <div className="absolute top-3 left-3">
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm"
            style={{ background: 'rgba(255,255,255,0.92)', color: catStyle.text }}
          >
            {category}
          </span>
        </div>
      </Link>

      {/* ── Content ──────────────────────────────────────────────────────────── */}
      <div className="p-5 flex flex-col flex-1">
        {/* Destination */}
        {destination && (
          <div className="flex items-center gap-1.5 mb-2.5">
            <FiMapPin size={11} className="text-blue-500 shrink-0" />
            <span className={`text-xs font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              {destination}{country ? `, ${country}` : ''}
            </span>
          </div>
        )}

        {/* Title */}
        <Link to={`/blogs/${_id}`}>
          <h2 className={`font-bold text-base leading-snug mb-2 hover:text-blue-600 transition-colors line-clamp-2 ${
            isDark ? 'text-slate-100' : 'text-slate-900'
          }`}>
            {title}
          </h2>
        </Link>

        {/* Excerpt */}
        <div className="flex-1 mb-4 min-h-0">
          <p className={`text-sm leading-relaxed line-clamp-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {snippet}
          </p>
        </div>

        {/* Footer */}
        <div className={`flex items-center gap-3 pt-3.5 border-t ${isDark ? 'border-[#1E2D45]' : 'border-slate-100'}`}>
          {/* Author */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-7 h-7 rounded-full overflow-hidden shrink-0">
              {authorAvatar ? (
                <img src={authorAvatar} alt={authorName} className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: 'var(--g-brand)' }}
                >
                  {authorName[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className={`text-xs font-semibold truncate ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {authorName}
              </p>
              <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                {formatDate(createdAt, { month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 shrink-0">
            {readTime && (
              <span className={`flex items-center gap-1 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <FiClock size={11} /> {readTime}m
              </span>
            )}
            <span className={`flex items-center gap-1 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              <FiHeart size={11} className="text-red-400" /> {likesCount}
            </span>
            {views !== undefined && (
              <span className={`flex items-center gap-1 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <FiEye size={11} /> {views}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default BlogCard;
