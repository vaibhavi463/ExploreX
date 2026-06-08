import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlusCircle, FiFileText, FiEye, FiHeart, FiEdit2, FiTrash2, FiMoreVertical } from 'react-icons/fi';
import { blogApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getImageUrl, formatDate, truncate } from '../utils/helpers';
import { BlogGridSkeleton } from '../components/common/SkeletonLoader';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, totalViews: 0, totalLikes: 0 });
  const [deleteId, setDeleteId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    const fetchMyBlogs = async () => {
      try {
        const { data } = await blogApi.getMyBlogs({ limit: 50 });
        const blogList = data.blogs || [];
        setBlogs(blogList);
        setStats({
          total: blogList.length,
          totalViews: blogList.reduce((s, b) => s + (b.views || 0), 0),
          totalLikes: blogList.reduce((s, b) => s + (b.likes?.length || 0), 0),
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyBlogs();
  }, []);

  const handleDelete = async (id) => {
    try {
      await blogApi.deleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b._id !== id));
      setStats((prev) => ({ ...prev, total: prev.total - 1 }));
      toast.success('Blog deleted successfully.');
    } catch {
      toast.error('Failed to delete blog.');
    } finally {
      setConfirmDelete(null);
    }
  };

  const statCards = [
    { label: 'Total Blogs', value: stats.total, icon: FiFileText, color: '#2563EB', bg: 'rgba(37,99,235,0.1)' },
    { label: 'Total Views', value: stats.totalViews.toLocaleString(), icon: FiEye, color: '#0EA5E9', bg: 'rgba(14,165,233,0.1)' },
    { label: 'Total Likes', value: stats.totalLikes.toLocaleString(), icon: FiHeart, color: '#F97316', bg: 'rgba(249,115,22,0.1)' },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard — ExploreX</title>
      </Helmet>

      <div className="pt-20 pb-16 min-h-screen" id="dashboard-page">
        {/* Header */}
        <div className={`py-10 mb-8 border-b ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} shadow-sm`}>
          <div className="container flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black mb-1">
                Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>! ✈️
              </h1>
              <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                Manage your travel stories and track your impact.
              </p>
            </div>
            <Link to="/dashboard/create" id="create-blog-btn"
              className="btn-primary">
              <FiPlusCircle size={18} /> New Story
            </Link>
          </div>
        </div>

        <div className="container">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10" id="stat-cards">
            {statCards.map(({ label, value, icon: Icon, color, bg }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card p-6"
                id={`stat-${label.toLowerCase().replace(' ', '-')}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: bg }}>
                    <Icon size={22} style={{ color }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
                </div>
                <div className="text-4xl font-black" style={{ color }}>{value}</div>
              </motion.div>
            ))}
          </div>

          {/* Blog List */}
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">My Stories</h2>
            <Link to="/dashboard/create" id="new-story-link"
              className="text-sm text-blue-600 font-semibold hover:underline flex items-center gap-1">
              <FiPlusCircle size={14} /> New Story
            </Link>
          </div>

          {loading ? (
            <BlogGridSkeleton count={6} />
          ) : blogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="my-blogs-grid">
              {blogs.map((blog, i) => (
                <motion.div
                  key={blog._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="card overflow-hidden group"
                  id={`my-blog-${blog._id}`}
                >
                  {/* Cover */}
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={getImageUrl(blog.coverImage, 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600')}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="badge badge-primary bg-white/90 text-blue-700 text-xs">{blog.category}</span>
                    </div>
                    {/* Actions */}
                    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link to={`/dashboard/edit/${blog._id}`} id={`edit-${blog._id}`}
                        className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-colors shadow-md">
                        <FiEdit2 size={13} />
                      </Link>
                      <button onClick={() => setConfirmDelete(blog._id)} id={`delete-${blog._id}`}
                        className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors shadow-md">
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-sm mb-2 line-clamp-2">{blog.title}</h3>
                    <p className={`text-xs line-clamp-2 mb-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {truncate(blog.content, 90)}
                    </p>
                    <div className={`flex items-center justify-between text-xs pt-3 border-t ${isDark ? 'border-slate-700 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
                      <span>{formatDate(blog.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><FiEye size={11} /> {blog.views || 0}</span>
                        <span className="flex items-center gap-1"><FiHeart size={11} /> {blog.likes?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
              id="no-blogs-dashboard"
            >
              <div className="text-8xl mb-6">✍️</div>
              <h3 className="text-2xl font-bold mb-3">No stories yet</h3>
              <p className={`mb-8 max-w-md mx-auto ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Your adventures are waiting to be told. Share your first travel story with the world!
              </p>
              <Link to="/dashboard/create" id="first-blog-btn" className="btn-primary">
                <FiPlusCircle /> Write Your First Story
              </Link>
            </motion.div>
          )}
        </div>
      </div>

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" id="delete-modal">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`rounded-3xl p-8 max-w-sm w-full shadow-2xl ${isDark ? 'bg-slate-800' : 'bg-white'}`}
          >
            <div className="text-5xl text-center mb-4">🗑️</div>
            <h3 className="text-xl font-bold text-center mb-2">Delete Story?</h3>
            <p className={`text-center text-sm mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              This action cannot be undone. All comments will also be deleted.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} id="cancel-delete-btn"
                className="flex-1 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 font-semibold transition-colors hover:bg-slate-50 dark:hover:bg-slate-700">
                Cancel
              </button>
              <button onClick={() => handleDelete(confirmDelete)} id="confirm-delete-btn"
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors">
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default DashboardPage;
