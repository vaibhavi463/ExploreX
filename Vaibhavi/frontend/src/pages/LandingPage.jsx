import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  FiSearch, FiArrowRight, FiMapPin, FiStar,
  FiTrendingUp, FiCompass, FiCamera, FiUsers,
} from 'react-icons/fi';
import BlogCard from '../components/blog/BlogCard';
import { BlogGridSkeleton } from '../components/common/SkeletonLoader';
import { blogApi, destinationApi } from '../api';
import { getImageUrl } from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';
import { Helmet } from 'react-helmet-async';

/* ── Static data ─────────────────────────────────────────────────────────────── */
const CATEGORIES = [
  { name: 'Adventure',  emoji: '🏔️', color: '#F97316', bg: 'rgba(249,115,22,0.08)' },
  { name: 'Beach',      emoji: '🏖️', color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)' },
  { name: 'Culture',    emoji: '🏛️', color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)' },
  { name: 'Food',       emoji: '🍜', color: '#F59E0B', bg: 'rgba(245,158,11,0.08)' },
  { name: 'City',       emoji: '🌆', color: '#2563EB', bg: 'rgba(37,99,235,0.08)' },
  { name: 'Mountain',   emoji: '⛰️', color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
  { name: 'Road Trip',  emoji: '🚗', color: '#EF4444', bg: 'rgba(239,68,68,0.08)' },
  { name: 'Luxury',     emoji: '✨', color: '#D97706', bg: 'rgba(217,119,6,0.08)' },
];

const STATS = [
  { value: '50K+',  label: 'Explorers',  icon: FiUsers   },
  { value: '120+',  label: 'Countries',  icon: FiMapPin   },
  { value: '10K+',  label: 'Stories',    icon: FiCamera   },
  { value: '4.9★',  label: 'Rating',     icon: FiStar     },
];

const TESTIMONIALS = [
  {
    name: 'Sarah J.', flag: '🇺🇸', country: 'United States',
    text: 'ExploreX transformed how I document my travels. The community is incredibly supportive and the design is stunning.',
  },
  {
    name: 'Marco R.', flag: '🇮🇹', country: 'Italy',
    text: "I've discovered incredible hidden gems thanks to the amazing bloggers here. This platform is a traveler's dream come true.",
  },
  {
    name: 'Priya K.', flag: '🇮🇳', country: 'India',
    text: 'From budget tips to luxury escapes, ExploreX has it all. My travel planning has never been easier or more inspiring.',
  },
];

const FALLBACK = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800&q=80';

const LandingPage = () => {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [destLoading,  setDestLoading]  = useState(true);
  const navigate = useNavigate();
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY       = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    const load = async () => {
      try {
        const [blogsRes, destRes] = await Promise.all([
          blogApi.getBlogs({ limit: 6, sortBy: 'popular' }),
          destinationApi.getDestinations({ featured: 'true', limit: 6 }),
        ]);
        setFeaturedBlogs(blogsRes.data.blogs    || []);
        setDestinations (destRes.data.destinations || []);
      } catch (e) {
        console.error(e);
      } finally {
        setBlogsLoading(false);
        setDestLoading(false);
      }
    };
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/blogs?search=${encodeURIComponent(searchQuery)}`);
  };

  /* ── Helpers ──────────────────────────────────────────────────────────────── */
  const sectionBase = 'py-20 md:py-24';

  return (
    <>
      <Helmet>
        <title>ExploreX — Discover & Share Travel Stories</title>
        <meta name="description" content="Discover amazing travel stories, destinations, and tips from travelers worldwide. Share your adventures on ExploreX." />
      </Helmet>

      {/* ════════════════════════════════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        id="hero"
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Parallax background */}
        <motion.div className="absolute inset-0" style={{ y: heroY }}>
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(145deg, #050A14 0%, #0D1B35 45%, #0C2A55 75%, #0369A1 100%)' }}
          />
          {/* Ambient orbs */}
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, transparent 70%)', filter: 'blur(60px)', animation: 'float 8s ease-in-out infinite' }} />
          <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.12) 0%, transparent 70%)', filter: 'blur(50px)', animation: 'float 6s ease-in-out infinite', animationDelay: '2s' }} />
          <div className="absolute top-1/2 right-1/3 w-[300px] h-[300px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)', filter: 'blur(40px)', animation: 'float 10s ease-in-out infinite', animationDelay: '4s' }} />
          {/* Subtle grid overlay */}
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </motion.div>

        {/* Hero content */}
        <motion.div
          className="relative z-10 container text-center text-white"
          style={{ opacity: heroOpacity }}
        >
          <motion.div
            initial={{ opacity: 0, y: 48 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Live badge */}
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium mb-10 border border-white/15">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              Trusted by 50,000+ explorers worldwide
            </div>

            {/* Headline */}
            <h1
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-tight mb-7"
              style={{ fontFamily: 'Poppins, sans-serif', letterSpacing: '-0.03em' }}
            >
              Every Journey<br />
              <span style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Tells a Story
              </span>
            </h1>

            <p className="text-lg md:text-xl text-blue-200 max-w-2xl mx-auto mb-12 leading-relaxed font-light">
              Discover breathtaking destinations, share your adventures, and connect with passionate travelers from every corner of the globe.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} id="hero-search-form" className="max-w-2xl mx-auto mb-12">
              <div className="flex glass rounded-2xl border border-white/15 overflow-hidden shadow-2xl">
                <div className="flex items-center pl-5 text-blue-300 shrink-0">
                  <FiSearch size={19} />
                </div>
                <input
                  id="hero-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search destinations, stories, categories..."
                  className="flex-1 bg-transparent text-white placeholder-blue-300/70 px-4 py-4 text-base outline-none"
                />
                <button
                  type="submit"
                  id="hero-search-btn"
                  className="m-2 px-7 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 shrink-0"
                  style={{ background: 'linear-gradient(135deg, #F59E0B, #F97316)', color: '#fff' }}
                >
                  Search
                </button>
              </div>
            </form>

            {/* CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/blogs" id="hero-explore-btn" className="btn-primary text-base px-7 py-3.5">
                <FiCompass size={18} /> Start Exploring
              </Link>
              <Link
                to="/register"
                id="hero-write-btn"
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-base text-white border border-white/25 hover:bg-white/8 transition-all duration-300"
              >
                <FiCamera size={18} /> Share Your Story
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
            id="hero-stats"
          >
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="glass rounded-2xl py-5 px-4 text-center border border-white/8">
                <Icon className="mx-auto mb-2 text-blue-300" size={20} />
                <div className="text-2xl font-black text-white">{value}</div>
                <div className="text-blue-300/80 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="w-6 h-10 border-2 border-white/25 rounded-full flex justify-center pt-2">
            <div className="w-1 h-3 bg-white/50 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          CATEGORIES
      ════════════════════════════════════════════════════════════════════════ */}
      <section className={sectionBase} id="categories">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            className="text-center mb-14"
          >
            <p className="section-label">Browse by Style</p>
            <h2 className="section-title mb-3">What Kind of Explorer Are You?</h2>
            <p className="section-subtitle mx-auto">
              From adrenaline peaks to serene beaches — find stories that match your travel spirit.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map(({ name, emoji, color, bg }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/blogs?category=${name}`}
                  id={`cat-${name.toLowerCase().replace(' ', '-')}`}
                  className="card group flex flex-col items-center justify-center gap-3 p-6 text-center cursor-pointer"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300"
                    style={{ background: bg }}
                  >
                    {emoji}
                  </div>
                  <span className="text-sm font-bold" style={{ color }}>{name}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          FEATURED DESTINATIONS
      ════════════════════════════════════════════════════════════════════════ */}
      {(destinations.length > 0 || destLoading) && (
        <section
          className={`${sectionBase} ${isDark ? 'bg-[#080E1A]' : 'bg-slate-50'}`}
          id="featured-destinations"
        >
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14"
            >
              <div>
                <p className="section-label">✈️ Featured Places</p>
                <h2 className="section-title">Top Destinations</h2>
                <p className="section-subtitle mt-2">
                  Handpicked destinations that are captivating travelers right now.
                </p>
              </div>
              <Link to="/destinations" id="all-destinations-link" className="btn-secondary shrink-0">
                View All <FiArrowRight size={15} />
              </Link>
            </motion.div>

            {destLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="skeleton rounded-3xl h-72" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {destinations.map((dest, i) => (
                  <motion.div
                    key={dest._id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    id={`dest-card-${dest._id}`}
                  >
                    <Link to={`/destinations/${dest._id}`} className="block group relative rounded-2xl overflow-hidden h-72 shadow-lg">
                      <img
                        src={getImageUrl(dest.image, FALLBACK)}
                        alt={dest.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { e.target.src = FALLBACK; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <h3 className="text-white font-bold text-lg leading-tight">{dest.name}</h3>
                        <p className="text-white/65 text-sm flex items-center gap-1.5 mt-1">
                          <FiMapPin size={12} /> {dest.country}
                        </p>
                      </div>
                      <div className="absolute top-4 right-4">
                        <span className="glass text-white text-xs font-semibold px-2.5 py-1 rounded-full border border-white/15">
                          {dest.continent || 'Explore'}
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          POPULAR BLOGS
      ════════════════════════════════════════════════════════════════════════ */}
      <section className={sectionBase} id="popular-blogs">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14"
          >
            <div>
              <p className="section-label"><FiTrendingUp size={11} /> Trending</p>
              <h2 className="section-title">Popular Travel Stories</h2>
              <p className="section-subtitle mt-2">
                The most-loved stories from our community of explorers.
              </p>
            </div>
            <Link to="/blogs" id="all-blogs-link" className="btn-secondary shrink-0">
              View All <FiArrowRight size={15} />
            </Link>
          </motion.div>

          {blogsLoading ? (
            <BlogGridSkeleton count={6} />
          ) : featuredBlogs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredBlogs.map((blog, i) => (
                <BlogCard key={blog._id} blog={blog} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">✍️</div>
              <h3 className="text-xl font-bold mb-2">No stories yet</h3>
              <p className={`mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Be the first to share your travel adventure!
              </p>
              <Link to="/register" className="btn-primary">Start Writing</Link>
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          TESTIMONIALS
      ════════════════════════════════════════════════════════════════════════ */}
      <section
        className={`${sectionBase} ${isDark ? 'bg-[#080E1A]' : 'bg-slate-50'}`}
        id="testimonials"
      >
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="section-label">💬 Community</p>
            <h2 className="section-title">Loved by Explorers</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, flag, country, text }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="card p-7"
                id={`testimonial-${i}`}
              >
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <FiStar key={j} size={14} className="text-amber-400" style={{ fill: '#F59E0B' }} />
                  ))}
                </div>
                <p className={`text-sm leading-relaxed mb-6 italic ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  "{text}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ background: 'var(--g-brand)' }}>
                    {flag}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{name}</p>
                    <p className={`text-xs flex items-center gap-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      <FiMapPin size={10} /> {country}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════════
          FINAL CTA
      ════════════════════════════════════════════════════════════════════════ */}
      <section className={sectionBase} id="cta">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden text-center text-white px-8 py-20"
            style={{ background: 'linear-gradient(135deg, #1D4ED8 0%, #0284C7 100%)' }}
          >
            {/* Decorative circles */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/8" />
            <div className="absolute -bottom-16 -left-8 w-64 h-64 rounded-full bg-white/5" />
            {/* Grid overlay */}
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '28px 28px' }} />

            <div className="relative z-10 max-w-2xl mx-auto">
              <h2
                className="text-4xl md:text-5xl font-black mb-5"
                style={{ fontFamily: 'Poppins, sans-serif', letterSpacing: '-0.03em' }}
              >
                Ready to Share Your Story?
              </h2>
              <p className="text-blue-100 text-lg mb-10 leading-relaxed">
                Join thousands of travel writers who inspire others every day. Your next adventure awaits on ExploreX.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/register"
                  id="cta-register"
                  className="flex items-center gap-2 px-9 py-4 bg-white font-bold rounded-xl hover:bg-blue-50 transition-all hover:scale-105 shadow-xl text-base"
                  style={{ color: '#1D4ED8' }}
                >
                  Start for Free <FiArrowRight size={17} />
                </Link>
                <Link
                  to="/blogs"
                  id="cta-browse"
                  className="flex items-center gap-2 px-9 py-4 border border-white/30 font-semibold rounded-xl text-white hover:bg-white/10 transition-all text-base"
                >
                  <FiCompass size={17} /> Browse Stories
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default LandingPage;
