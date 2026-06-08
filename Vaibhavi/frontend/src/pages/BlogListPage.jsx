import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import BlogCard from '../components/blog/BlogCard';
import { BlogGridSkeleton } from '../components/common/SkeletonLoader';
import { blogApi } from '../api';
import { debounce } from '../utils/helpers';
import { Helmet } from 'react-helmet-async';
import { useTheme } from '../context/ThemeContext';

const CATEGORIES = ['All', 'Adventure', 'Beach', 'Mountain', 'City', 'Culture', 'Food', 'Budget', 'Luxury', 'Solo', 'Family', 'Road Trip', 'Photography'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'popular', label: 'Most Liked' },
  { value: 'views', label: 'Most Viewed' },
];

const BlogListPage = () => {
  const { isDark } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 9 });
  const [showFilters, setShowFilters] = useState(false);

  // Filter state from URL params
  const searchQuery = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';
  const sortBy = searchParams.get('sortBy') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');

  const [localSearch, setLocalSearch] = useState(searchQuery);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, sortBy };
      if (searchQuery) params.search = searchQuery;
      if (category !== 'All') params.category = category;

      const { data } = await blogApi.getBlogs(params);
      setBlogs(data.blogs || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 9 });
    } catch (err) {
      console.error('Failed to fetch blogs:', err);
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, category, sortBy, page]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  const updateParams = (updates) => {
    const current = Object.fromEntries(searchParams);
    setSearchParams({ ...current, ...updates, page: '1' });
  };

  const debouncedSearch = useCallback(
    debounce((val) => updateParams({ search: val }), 500),
    [searchParams]
  );

  const handleSearchChange = (e) => {
    setLocalSearch(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handlePageChange = (newPage) => {
    const current = Object.fromEntries(searchParams);
    setSearchParams({ ...current, page: String(newPage) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const hasActiveFilters = searchQuery || category !== 'All' || sortBy !== 'newest';

  return (
    <>
      <Helmet>
        <title>Blogs — ExploreX</title>
        <meta name="description" content="Browse thousands of travel stories, tips, and destination guides from around the world on ExploreX." />
      </Helmet>

      {/* Page Header */}
      <section
        className="pt-28 pb-12"
        style={{ background: isDark ? 'linear-gradient(135deg, #080E1A, #111827)' : 'linear-gradient(135deg, #EFF6FF, #F0F9FF)' }}
        id="blog-list-header"
      >
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <p className="section-label mb-4">All Stories</p>
            <h1 className="section-title mb-3">
              Explore <span className="gradient-text">Blogs</span>
            </h1>
            <p className="section-subtitle">
              Discover authentic adventures and hidden gems from our community of passionate travelers.
            </p>
            <p className={`text-sm font-medium mt-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              {loading ? 'Loading...' : `${pagination.total} stories found`}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-10" id="blog-list-content">
        <div className="container">
          {/* Search & Filter Bar */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            {/* Search */}
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                id="blog-search-input"
                type="text"
                value={localSearch}
                onChange={handleSearchChange}
                placeholder="Search stories, destinations..."
                className="input-field pl-12"
              />
              {localSearch && (
                <button onClick={() => { setLocalSearch(''); updateParams({ search: '' }); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <FiX size={16} />
                </button>
              )}
            </div>

            {/* Sort */}
            <select
              id="blog-sort-select"
              value={sortBy}
              onChange={(e) => updateParams({ sortBy: e.target.value })}
              className="input-field w-auto min-w-[160px]"
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>

            {/* Filter Toggle */}
            <button
              id="blog-filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium border-2 transition-all ${
                showFilters ? 'border-blue-500 text-blue-600 bg-blue-50' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <FiFilter size={16} /> Filters {hasActiveFilters && <span className="w-2 h-2 bg-blue-500 rounded-full" />}
            </button>

            {hasActiveFilters && (
              <button onClick={clearFilters} id="clear-filters-btn"
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-red-500 border-2 border-red-200 hover:bg-red-50 transition-all">
                <FiX size={16} /> Clear
              </button>
            )}
          </div>

          {/* Category Filter */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
              id="category-filter"
            >
              <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} shadow-sm`}>
                <p className="text-sm font-semibold mb-4 text-slate-500">CATEGORY</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      id={`category-filter-${cat.toLowerCase()}`}
                      onClick={() => updateParams({ category: cat })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                        category === cat
                          ? 'border-blue-500 bg-blue-500 text-white shadow-md'
                          : isDark
                          ? 'border-slate-600 hover:border-blue-400 text-slate-300'
                          : 'border-slate-200 hover:border-blue-300 text-slate-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Blog Grid */}
          {loading ? (
            <BlogGridSkeleton count={9} />
          ) : blogs.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {blogs.map((blog, i) => (
                  <BlogCard key={blog._id} blog={blog} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2" id="blog-pagination">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    id="prev-page-btn"
                    className="p-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:border-blue-400 transition-colors"
                  >
                    <FiChevronLeft size={18} />
                  </button>

                  {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => handlePageChange(p)}
                        id={`page-btn-${p}`}
                        className={`w-10 h-10 rounded-xl font-semibold text-sm transition-all border-2 ${
                          page === p
                            ? 'border-blue-500 bg-blue-500 text-white shadow-md'
                            : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === pagination.pages}
                    id="next-page-btn"
                    className="p-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:border-blue-400 transition-colors"
                  >
                    <FiChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
              id="no-blogs-found"
            >
              <div className="text-7xl mb-6">🔍</div>
              <h3 className="text-2xl font-bold mb-3">No stories found</h3>
              <p className={`mb-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {hasActiveFilters ? 'Try adjusting your filters or search terms.' : 'Be the first to share a travel story!'}
              </p>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
              )}
            </motion.div>
          )}
        </div>
      </section>
    </>
  );
};

export default BlogListPage;
