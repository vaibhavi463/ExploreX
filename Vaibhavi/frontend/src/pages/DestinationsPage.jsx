import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMapPin, FiSearch, FiGlobe } from 'react-icons/fi';
import { destinationApi } from '../api';
import { getImageUrl } from '../utils/helpers';
import { Helmet } from 'react-helmet-async';
import { useTheme } from '../context/ThemeContext';

const CONTINENTS = ['All', 'Asia', 'Europe', 'Americas', 'Africa', 'Oceania'];

const FALLBACK = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800';

const DestinationsPage = () => {
  const { isDark } = useTheme();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [continent, setContinent] = useState('All');

  useEffect(() => {
    const fetchDest = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (continent !== 'All') params.continent = continent;
        const { data } = await destinationApi.getDestinations(params);
        setDestinations(data.destinations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDest();
  }, [search, continent]);

  return (
    <>
      <Helmet>
        <title>Destinations — ExploreX</title>
        <meta name="description" content="Explore breathtaking destinations around the world with travel guides, tips, and stories." />
      </Helmet>

      {/* Header */}
      <section className="pt-28 pb-16 text-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #0369A1 100%)' }}
        id="destinations-header">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, #F59E0B 0%, transparent 50%), radial-gradient(circle at 80% 50%, #0EA5E9 0%, transparent 50%)'
        }} />
        <div className="container relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <FiGlobe className="mx-auto mb-4 text-blue-300" size={48} />
            <h1 className="text-5xl md:text-6xl font-black text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Explore the <span className="gradient-text-warm">World</span>
            </h1>
            <p className="text-blue-200 text-xl mb-8 max-w-2xl mx-auto">
              Discover extraordinary destinations and plan your next unforgettable adventure.
            </p>

            {/* Search */}
            <div className="max-w-xl mx-auto relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                id="destination-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destinations or countries..."
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white text-slate-900 font-medium outline-none shadow-xl text-lg"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-12" id="destinations-content">
        <div className="container">
          {/* Continent Filter */}
          <div className="flex flex-wrap gap-3 mb-10 justify-center" id="continent-filter">
            {CONTINENTS.map((c) => (
              <button
                key={c}
                id={`continent-${c.toLowerCase()}`}
                onClick={() => setContinent(c)}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all border-2 ${
                  continent === c
                    ? 'border-blue-500 bg-blue-500 text-white shadow-md'
                    : isDark
                    ? 'border-slate-600 hover:border-blue-400 text-slate-300'
                    : 'border-slate-200 hover:border-blue-300 text-slate-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="skeleton rounded-3xl h-72" />
              ))}
            </div>
          ) : destinations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.map((dest, i) => (
                <motion.div
                  key={dest._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  id={`dest-${dest._id}`}
                >
                  <Link to={`/destinations/${dest._id}`} className="block group">
                    <div className="relative rounded-3xl overflow-hidden h-72 shadow-lg">
                      <img
                        src={getImageUrl(dest.image, FALLBACK)}
                        alt={dest.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => { e.target.src = FALLBACK; }}
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      {dest.isFeatured && (
                        <div className="absolute top-4 left-4">
                          <span className="glass text-white text-xs font-bold px-3 py-1 rounded-full border border-white/20">
                            ⭐ Featured
                          </span>
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <span className="glass text-white text-xs font-medium px-3 py-1 rounded-full border border-white/20">
                          {dest.continent}
                        </span>
                      </div>
                      <div className="absolute bottom-0 p-6">
                        <h2 className="text-white font-bold text-xl mb-1">{dest.name}</h2>
                        <div className="flex items-center gap-2 text-white/80 text-sm mb-2">
                          <FiMapPin size={13} /> {dest.country}
                        </div>
                        <p className="text-white/60 text-sm line-clamp-2">{dest.description?.substring(0, 100)}...</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24" id="no-destinations">
              <div className="text-7xl mb-6">🌍</div>
              <h3 className="text-2xl font-bold mb-3">No destinations found</h3>
              <p className={`${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {search ? 'Try a different search term.' : 'Destinations will appear here once added.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default DestinationsPage;
