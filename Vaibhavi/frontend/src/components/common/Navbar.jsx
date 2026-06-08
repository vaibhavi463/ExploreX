import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSun, FiMoon, FiMenu, FiX, FiUser, FiLogOut,
  FiPlusCircle, FiGrid, FiCompass,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getImageUrl } from '../../utils/helpers';

/* ── ExploreX Logo SVG ──────────────────────────────────────────────────────── */
const ExploreXIcon = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ex-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#0EA5E9" />
      </linearGradient>
    </defs>
    {/* Background */}
    <rect width="34" height="34" rx="9" fill="url(#ex-grad)" />
    {/* Compass lines forming X */}
    <line x1="10" y1="10" x2="24" y2="24" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="24" y1="10" x2="10" y2="24" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
    {/* Center glow dot */}
    <circle cx="17" cy="17" r="2.6" fill="white" opacity="0.95" />
    {/* Arrow tips on N/E/S/W */}
    <circle cx="10" cy="10" r="1.3" fill="white" opacity="0.7" />
    <circle cx="24" cy="10" r="1.3" fill="white" opacity="0.7" />
    <circle cx="24" cy="24" r="1.3" fill="white" opacity="0.7" />
    <circle cx="10" cy="24" r="1.3" fill="white" opacity="0.7" />
  </svg>
);

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/destinations', label: 'Destinations' },
];

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  /* scroll detection */
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* close dropdown on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setIsDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    setIsDropdownOpen(false);
    navigate('/');
  };

  /* navbar bg transitions */
  const navBg = isScrolled
    ? isDark
      ? 'bg-[#080E1A]/95 border-[#1E2D45] shadow-[0_4px_24px_rgba(0,0,0,0.4)]'
      : 'bg-white/96 border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.08)]'
    : 'bg-transparent border-transparent';

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 inset-x-0 z-50 border-b navbar-blur transition-all duration-300 ${navBg}`}
    >
      <div className="container">
        <nav className="flex items-center justify-between" style={{ height: '64px' }}>

          {/* ── Logo ────────────────────────────────────────────────────────── */}
          <Link to="/" id="nav-logo" className="flex items-center gap-2.5 shrink-0">
            <ExploreXIcon size={34} />
            <span
              className="text-[1.2rem] font-black tracking-tight"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              <span className={isDark ? 'text-white' : 'text-slate-900'}>Explore</span>
              <span className="gradient-text">X</span>
            </span>
          </Link>

          {/* ── Desktop Nav Links ────────────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-2">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                id={`nav-${label.toLowerCase()}`}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? isDark
                        ? 'text-blue-400 bg-blue-950/60'
                        : 'text-blue-600 bg-blue-50'
                      : isDark
                      ? 'text-slate-400 hover:text-white hover:bg-white/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* ── Right Controls ───────────────────────────────────────────────── */}
          <div className="flex items-center gap-1.5">

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              id="theme-toggle"
              aria-label="Toggle theme"
              className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200 ${
                isDark
                  ? 'text-amber-400 hover:bg-amber-400/10'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              {isDark ? <FiSun size={17} /> : <FiMoon size={17} />}
            </button>

            {isAuthenticated ? (
              <>
                {/* Write CTA */}
                <Link
                  to="/dashboard/create"
                  id="nav-write-btn"
                  className="hidden md:flex btn-primary py-2 px-4 text-sm"
                >
                  <FiPlusCircle size={15} />
                  Write
                </Link>

                {/* Avatar + Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    id="user-menu-btn"
                    className={`flex items-center p-1 rounded-xl transition-all ${
                      isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg overflow-hidden ring-2 ring-blue-500/60">
                      {user?.avatar ? (
                        <img src={getImageUrl(user.avatar)} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center text-white text-sm font-bold"
                          style={{ background: 'var(--g-brand)' }}
                        >
                          {user?.name?.[0]?.toUpperCase()}
                        </div>
                      )}
                    </div>
                  </button>

                  <AnimatePresence>
                    {isDropdownOpen && (
                      <motion.div
                        id="user-dropdown"
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.14 }}
                        className={`absolute right-0 mt-2.5 w-54 rounded-2xl border shadow-2xl overflow-hidden z-50 ${
                          isDark
                            ? 'bg-[#111827] border-[#1E2D45]'
                            : 'bg-white border-slate-200'
                        }`}
                        style={{ width: '210px' }}
                      >
                        {/* User info */}
                        <div className={`px-4 py-3.5 border-b ${isDark ? 'border-[#1E2D45]' : 'border-slate-100'}`}>
                          <p className="font-semibold text-sm leading-tight">{user?.name}</p>
                          <p className={`text-xs mt-0.5 truncate ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                            {user?.email}
                          </p>
                        </div>

                        {/* Menu items */}
                        <div className="p-1.5">
                          {[
                            { to: '/dashboard', icon: FiGrid, label: 'Dashboard', id: 'nav-dashboard' },
                            { to: '/dashboard/profile', icon: FiUser, label: 'Profile', id: 'nav-profile' },
                            { to: '/dashboard/create', icon: FiPlusCircle, label: 'Write Story', id: 'nav-write' },
                          ].map(({ to, icon: Icon, label, id }) => (
                            <Link
                              key={to}
                              to={to}
                              id={id}
                              onClick={() => setIsDropdownOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                isDark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <Icon size={15} className={isDark ? 'text-slate-500' : 'text-slate-400'} />
                              {label}
                            </Link>
                          ))}

                          <div className={`my-1 mx-1 h-px ${isDark ? 'bg-[#1E2D45]' : 'bg-slate-100'}`} />

                          <button
                            onClick={handleLogout}
                            id="nav-logout"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/8 w-full text-left transition-colors"
                          >
                            <FiLogOut size={15} />
                            Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  to="/login"
                  id="nav-login"
                  className={`btn-ghost ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600'}`}
                >
                  Login
                </Link>
                <Link to="/register" id="nav-register" className="btn-primary py-2 px-4 text-sm">
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              id="mobile-menu-btn"
              aria-label="Toggle menu"
              className={`md:hidden w-9 h-9 flex items-center justify-center rounded-xl transition-colors ${
                isDark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              {isMobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </nav>
      </div>

      {/* ── Mobile Menu ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className={`md:hidden border-t overflow-hidden ${
              isDark ? 'bg-[#080E1A] border-[#1E2D45]' : 'bg-white border-slate-200'
            }`}
          >
            <div className="container py-3 flex flex-col gap-0.5">
              {NAV_LINKS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  id={`mobile-nav-${label.toLowerCase()}`}
                  onClick={() => setIsMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                      isActive
                        ? isDark ? 'text-blue-400 bg-blue-950/60' : 'text-blue-600 bg-blue-50'
                        : isDark ? 'text-slate-300' : 'text-slate-700'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}

              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    id="mobile-dashboard"
                    onClick={() => setIsMobileOpen(false)}
                    className={`px-4 py-3 rounded-xl font-medium text-sm transition-colors ${isDark ? 'text-slate-300' : 'text-slate-700'}`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/dashboard/create"
                    id="mobile-create"
                    onClick={() => setIsMobileOpen(false)}
                    className="btn-primary mt-2 justify-center"
                  >
                    <FiPlusCircle size={16} /> Write Story
                  </Link>
                </>
              ) : (
                <div className="flex gap-2 mt-2">
                  <Link to="/login" id="mobile-login" onClick={() => setIsMobileOpen(false)} className="btn-secondary flex-1 justify-center text-sm">
                    Login
                  </Link>
                  <Link to="/register" id="mobile-register" onClick={() => setIsMobileOpen(false)} className="btn-primary flex-1 justify-center text-sm">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
