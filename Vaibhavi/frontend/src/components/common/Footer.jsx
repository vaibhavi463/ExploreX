import { Link } from 'react-router-dom';
import { FiTwitter, FiInstagram, FiFacebook, FiYoutube, FiMail, FiMapPin, FiArrowRight } from 'react-icons/fi';

/* ── Inline ExploreX logo (same as Navbar) ────────────────────────────────── */
const ExploreXIcon = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ex-ft-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#0EA5E9" />
      </linearGradient>
    </defs>
    <rect width="34" height="34" rx="9" fill="url(#ex-ft-grad)" />
    <line x1="10" y1="10" x2="24" y2="24" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="24" y1="10" x2="10" y2="24" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="17" cy="17" r="2.6" fill="white" opacity="0.95" />
    <circle cx="10" cy="10" r="1.3" fill="white" opacity="0.6" />
    <circle cx="24" cy="10" r="1.3" fill="white" opacity="0.6" />
    <circle cx="24" cy="24" r="1.3" fill="white" opacity="0.6" />
    <circle cx="10" cy="24" r="1.3" fill="white" opacity="0.6" />
  </svg>
);

const FOOTER_LINKS = {
  Explore: [
    { to: '/blogs', label: 'All Blogs' },
    { to: '/destinations', label: 'Destinations' },
    { to: '/blogs?category=Adventure', label: 'Adventure' },
    { to: '/blogs?category=Beach', label: 'Beach Escapes' },
    { to: '/blogs?category=City', label: 'City Breaks' },
    { to: '/blogs?category=Culture', label: 'Culture' },
  ],
  Community: [
    { to: '/register', label: 'Start Blogging' },
    { to: '/login', label: 'Sign In' },
    { to: '/dashboard', label: 'Dashboard' },
  ],
};

const SOCIAL = [
  { icon: FiTwitter, href: '#', id: 'footer-twitter',    label: 'Twitter' },
  { icon: FiInstagram, href: '#', id: 'footer-instagram', label: 'Instagram' },
  { icon: FiFacebook,  href: '#', id: 'footer-facebook',  label: 'Facebook' },
  { icon: FiYoutube,   href: '#', id: 'footer-youtube',   label: 'YouTube' },
];

const Footer = () => {
  return (
    <footer className="mt-24 bg-[#050A14]" id="site-footer">

      {/* ── Newsletter strip ─────────────────────────────────────────────────── */}
      <div
        className="py-14 px-4 text-center"
        style={{ background: 'linear-gradient(135deg, #1D4ED8 0%, #0284C7 100%)' }}
        id="newsletter-section"
      >
        <div className="container max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-200 mb-3">
            Stay Inspired
          </p>
          <h2
            className="text-3xl md:text-4xl font-black text-white mb-3"
            style={{ fontFamily: 'Poppins, sans-serif', letterSpacing: '-0.02em' }}
          >
            Join 50,000+ Explorers
          </h2>
          <p className="text-blue-200 mb-8 text-base max-w-md mx-auto">
            Weekly travel stories, destination guides, and exclusive tips — straight to your inbox.
          </p>
          <form
            id="newsletter-form"
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              id="newsletter-email"
              placeholder="your@email.com"
              className="flex-1 px-5 py-3.5 rounded-xl text-slate-900 font-medium bg-white outline-none text-sm"
            />
            <button
              type="submit"
              id="newsletter-submit"
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-blue-700 bg-white hover:bg-blue-50 transition-colors text-sm whitespace-nowrap"
            >
              Subscribe <FiArrowRight size={15} />
            </button>
          </form>
        </div>
      </div>

      {/* ── Main footer grid ─────────────────────────────────────────────────── */}
      <div className="container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-14">

          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link to="/" id="footer-logo" className="flex items-center gap-2.5 mb-4">
              <ExploreXIcon size={30} />
              <span
                className="text-lg font-black text-white"
                style={{ fontFamily: 'Poppins, sans-serif' }}
              >
                Explore<span className="gradient-text">X</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              A community of passionate travelers sharing authentic stories, hidden gems, and unforgettable experiences from across the globe.
            </p>
            <div className="flex gap-2">
              {SOCIAL.map(({ icon: Icon, href, id, label }) => (
                <a
                  key={id}
                  href={href}
                  id={id}
                  aria-label={label}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-all duration-200"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-bold text-white mb-4 tracking-wide">{title}</h4>
              <ul className="space-y-2.5">
                {links.map(({ to, label }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="text-sm text-slate-500 hover:text-slate-200 transition-colors duration-200"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact column */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 tracking-wide">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-slate-500">
                <FiMail size={14} className="text-blue-500 mt-0.5 shrink-0" />
                hello@explorex.travel
              </li>
              <li className="flex items-start gap-2.5 text-sm text-slate-500">
                <FiMapPin size={14} className="text-blue-500 mt-0.5 shrink-0" />
                Built for travelers everywhere
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ───────────────────────────────────────────────────────── */}
      <div className="border-t border-white/5 py-5">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} ExploreX. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            {['Privacy', 'Terms', 'Cookies'].map((item) => (
              <a key={item} href="#" className="text-xs text-slate-600 hover:text-slate-300 transition-colors">
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
