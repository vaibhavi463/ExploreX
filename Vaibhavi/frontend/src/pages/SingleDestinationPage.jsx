import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMapPin, FiClock, FiSun, FiDollarSign, FiMessageSquare, FiArrowLeft, FiGlobe } from 'react-icons/fi';
import { destinationApi } from '../api';
import { getImageUrl } from '../utils/helpers';
import { Helmet } from 'react-helmet-async';
import { useTheme } from '../context/ThemeContext';

const FALLBACK = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200';

const SingleDestinationPage = () => {
  const { id } = useParams();
  const { isDark } = useTheme();
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDest = async () => {
      try {
        const { data } = await destinationApi.getDestinationById(id);
        setDestination(data.destination);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDest();
  }, [id]);

  if (loading) return (
    <div className="pt-20">
      <div className="skeleton w-full h-96" />
      <div className="container py-10 space-y-4">
        <div className="skeleton h-10 w-3/4" />
        <div className="skeleton h-6 w-1/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-4/5" />
      </div>
    </div>
  );

  if (!destination) return (
    <div className="pt-28 container text-center py-20" id="dest-not-found">
      <div className="text-6xl mb-4">🌍</div>
      <h2 className="text-2xl font-bold mb-4">Destination not found</h2>
      <Link to="/destinations" className="btn-primary">Browse Destinations</Link>
    </div>
  );

  const imgSrc = getImageUrl(destination.image, FALLBACK);

  return (
    <>
      <Helmet>
        <title>{destination.name}, {destination.country} — ExploreX</title>
        <meta name="description" content={destination.description?.substring(0, 160)} />
      </Helmet>

      {/* Hero Section */}
      <div className="relative h-[55vh] min-h-[350px] max-h-[500px]" id="dest-hero">
        <img src={imgSrc} alt={destination.name} className="w-full h-full object-cover"
          onError={(e) => { e.target.src = FALLBACK; }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-16">
          <Link to="/destinations" className="text-white/70 hover:text-white flex items-center gap-2 text-sm mb-6 transition-colors w-fit">
            <FiArrowLeft size={16} /> All Destinations
          </Link>
          <div className="glass rounded-2xl p-6 max-w-2xl border border-white/20">
            <div className="flex items-center gap-2 text-blue-300 text-sm mb-3">
              <FiMapPin size={14} /> {destination.country} • {destination.continent}
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {destination.name}
            </h1>
            {destination.climate && (
              <span className="badge bg-white/20 text-white border border-white/30">{destination.climate} Climate</span>
            )}
          </div>
        </div>
      </div>

      <div className="container max-w-5xl py-12" id="dest-content">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-10">
            {/* About */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-2xl font-bold mb-4">About {destination.name}</h2>
              <p className={`leading-relaxed text-lg ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {destination.description}
              </p>
            </motion.section>

            {/* Attractions */}
            {destination.attractions?.length > 0 && (
              <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <h2 className="text-2xl font-bold mb-6">🏛️ Top Attractions</h2>
                <div className="space-y-4">
                  {destination.attractions.map((attr, i) => (
                    <div key={i} className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                      id={`attraction-${i}`}>
                      <h3 className="font-bold text-lg mb-1">{attr.name}</h3>
                      {attr.description && <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{attr.description}</p>}
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* Travel Tips */}
            {destination.travelTips?.length > 0 && (
              <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h2 className="text-2xl font-bold mb-6">💡 Travel Tips</h2>
                <ul className="space-y-3">
                  {destination.travelTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3" id={`tip-${i}`}>
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                        style={{ background: 'var(--g-brand)' }}>
                        {i + 1}
                      </span>
                      <p className={isDark ? 'text-slate-300' : 'text-slate-700'}>{tip}</p>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Facts */}
            <div className={`card p-6`} id="dest-facts">
              <h3 className="font-bold text-lg mb-5">Quick Facts</h3>
              <div className="space-y-4">
                {destination.bestTimeToVisit && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                      <FiSun className="text-yellow-500" size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Best Time</p>
                      <p className="font-medium text-sm">{destination.bestTimeToVisit}</p>
                    </div>
                  </div>
                )}
                {destination.language && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(37, 99, 235, 0.1)' }}>
                      <FiMessageSquare className="text-blue-500" size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Language</p>
                      <p className="font-medium text-sm">{destination.language}</p>
                    </div>
                  </div>
                )}
                {destination.currency && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                      <FiDollarSign className="text-green-500" size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Currency</p>
                      <p className="font-medium text-sm">{destination.currency}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139, 92, 246, 0.1)' }}>
                    <FiGlobe className="text-purple-500" size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Continent</p>
                    <p className="font-medium text-sm">{destination.continent}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="rounded-2xl p-6 text-white text-center" style={{ background: 'var(--g-brand)' }}>
              <div className="text-4xl mb-3">✈️</div>
              <h3 className="font-bold text-lg mb-2">Ready to Explore?</h3>
              <p className="text-blue-100 text-sm mb-4">Read travel stories from {destination.name}</p>
              <Link to={`/blogs?destination=${destination.name}`} id="explore-dest-blogs"
                className="block w-full py-3 bg-white rounded-xl font-bold text-blue-700 hover:bg-blue-50 transition-colors text-sm">
                Find Stories
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SingleDestinationPage;
