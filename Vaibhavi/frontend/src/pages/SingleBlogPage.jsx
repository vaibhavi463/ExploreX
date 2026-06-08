import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHeart, FiShare2, FiClock, FiEye, FiMapPin, FiCalendar,
  FiMessageCircle, FiTrash2, FiArrowLeft, FiCopy, FiTwitter,
} from 'react-icons/fi';
import { blogApi, commentApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getImageUrl, formatDate, timeAgo } from '../utils/helpers';
import { SingleBlogSkeleton } from '../components/common/SkeletonLoader';
import BlogCard from '../components/blog/BlogCard';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&q=80';

const SingleBlogPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { isDark } = useTheme();

  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      setLoading(true);
      try {
        const { data } = await blogApi.getBlogById(id);
        setBlog(data.blog);
        setRelatedBlogs(data.relatedBlogs || []);
        setLikesCount(data.blog.likes?.length || 0);
        if (user) setLiked(data.blog.likes?.includes(user._id));

        const commentsRes = await commentApi.getComments(id);
        setComments(commentsRes.data.comments || []);
      } catch (err) {
        console.error('Failed to fetch blog:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id, user]);

  const handleLike = async () => {
    if (!isAuthenticated) { toast.error('Please login to like posts.'); return; }
    if (likeLoading) return;
    setLikeLoading(true);
    try {
      const { data } = await blogApi.toggleLike(id);
      setLiked(data.liked);
      setLikesCount(data.likesCount);
      toast.success(data.message);
    } catch { toast.error('Failed to update like.'); }
    finally { setLikeLoading(false); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to comment.'); return; }
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      const { data } = await commentApi.createComment({ blogId: id, content: commentText });
      setComments((prev) => [data.comment, ...prev]);
      setCommentText('');
      toast.success('Comment posted!');
    } catch { toast.error('Failed to post comment.'); }
    finally { setCommentLoading(false); }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.success('Comment deleted.');
    } catch { toast.error('Failed to delete comment.'); }
  };

  const handleShare = (method) => {
    const url = window.location.href;
    if (method === 'copy') {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    } else if (method === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(blog.title)}&url=${encodeURIComponent(url)}`, '_blank');
    }
    setShareOpen(false);
  };

  if (loading) return <div className="pt-20"><SingleBlogSkeleton /></div>;

  if (!blog) {
    return (
      <div className="pt-28 container text-center py-20" id="blog-not-found">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-2xl font-bold mb-4">Blog not found</h2>
        <Link to="/blogs" className="btn-primary">Browse All Blogs</Link>
      </div>
    );
  }

  const coverSrc = getImageUrl(blog.coverImage, FALLBACK_IMAGE);
  const authorAvatar = blog.author?.avatar ? getImageUrl(blog.author.avatar) : null;

  return (
    <>
      <Helmet>
        <title>{blog.title} — ExploreX</title>
        <meta name="description" content={blog.excerpt || blog.title} />
        <meta property="og:title" content={blog.title} />
        <meta property="og:image" content={coverSrc} />
      </Helmet>

      {/* Back Button */}
      <div className="pt-24 pb-4 container">
        <Link to="/blogs" id="back-to-blogs" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors">
          <FiArrowLeft size={16} /> Back to Blogs
        </Link>
      </div>

      <article className="container max-w-5xl pb-16" id="blog-article">
        
        {/* Layout Section */}
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start relative">
          
          {/* Left Side: Cover Image (Sticky) */}
          <div className="w-full md:w-5/12 lg:w-1/3 shrink-0 sticky top-28 z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="rounded-3xl overflow-hidden shadow-2xl w-full"
              id="blog-cover"
            >
              <img
                src={coverSrc}
                alt={blog.title}
                className="w-full h-64 md:h-auto md:aspect-[4/5] object-cover"
                onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
              />
            </motion.div>
          </div>

          {/* Right Side: Details, Content & Comments */}
          <div className="flex-1 w-full min-w-0">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="pt-2 md:pt-0">
            {/* Category & Tags */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="badge badge-primary">{blog.category}</span>
              {blog.tags?.map((tag) => (
                <span key={tag} className={`text-xs px-3 py-1.5 rounded-full font-medium ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                  #{tag}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-3xl lg:text-5xl font-black leading-tight mb-6" id="blog-title" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {blog.title}
            </h1>

            {/* Meta */}
            <div className={`flex flex-col gap-6 mb-8 pb-8 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              {/* Author */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full overflow-hidden ring-4 ring-blue-500/20 shadow-md">
                  {authorAvatar ? (
                    <img src={authorAvatar} alt={blog.author?.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-lg"
                      style={{ background: 'var(--g-brand)' }}>
                      {blog.author?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-bold text-base">{blog.author?.name}</p>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {blog.author?.bio?.substring(0, 60) || 'Travel Writer'}
                  </p>
                </div>
              </div>

              {/* Stats & Info */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <span className={`flex items-center gap-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  <FiCalendar size={15} className="text-blue-500" /> {formatDate(blog.createdAt)}
                </span>
                <span className={`flex items-center gap-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  <FiClock size={15} className="text-orange-500" /> {blog.readTime} min read
                </span>
                <span className={`flex items-center gap-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  <FiMapPin size={15} className="text-emerald-500" /> {blog.destination}{blog.country ? `, ${blog.country}` : ''}
                </span>
                <span className={`flex items-center gap-2 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  <FiEye size={15} className="text-purple-500" /> {blog.views} views
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3" id="blog-actions">
              {/* Like */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleLike}
                disabled={likeLoading}
                id="like-btn"
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                  liked
                    ? 'border-red-400 bg-red-50 text-red-500 dark:bg-red-900/20'
                    : isDark
                    ? 'border-slate-700 hover:border-red-400 text-slate-300'
                    : 'border-slate-200 hover:border-red-300 text-slate-600'
                }`}
              >
                <FiHeart size={18} className={liked ? 'fill-current' : ''} />
                {likesCount} {liked ? 'Liked' : 'Like'}
              </motion.button>

              {/* Share */}
              <div className="relative">
                <button
                  onClick={() => setShareOpen(!shareOpen)}
                  id="share-btn"
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                    isDark ? 'border-slate-700 hover:border-blue-400 text-slate-300' : 'border-slate-200 hover:border-blue-300 text-slate-600'
                  }`}
                >
                  <FiShare2 size={18} /> Share
                </button>
                {shareOpen && (
                  <div className={`absolute top-14 left-0 rounded-xl shadow-xl border p-2 min-w-[180px] z-10 ${
                    isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'
                  }`} id="share-dropdown">
                    <button onClick={() => handleShare('copy')} id="copy-link-btn"
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold hover:bg-blue-50 dark:hover:bg-blue-900/30 text-left transition-colors`}>
                      <FiCopy size={16} className="text-blue-500" /> Copy Link
                    </button>
                    <button onClick={() => handleShare('twitter')} id="share-twitter-btn"
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold hover:bg-sky-50 dark:hover:bg-sky-900/30 text-left transition-colors`}>
                      <FiTwitter size={16} className="text-sky-500" /> Share on X
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Blog Content */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="w-full mt-10">
          <div
            className="prose-blog mb-20 p-8 md:p-12 rounded-3xl shadow-sm border"
            style={{ 
              background: isDark ? 'rgba(30, 41, 59, 0.4)' : '#ffffff',
              borderColor: isDark ? 'rgba(51, 65, 85, 0.5)' : '#f1f5f9'
            }}
            dangerouslySetInnerHTML={{ __html: blog.content }}
            id="blog-content"
          />
        </motion.div>

        {/* Comments Section */}
        <section id="comments-section" className={`border-t pt-10 ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
            <FiMessageCircle className="text-blue-500" /> Comments ({comments.length})
          </h2>

          {/* Add Comment */}
          {isAuthenticated ? (
            <form onSubmit={handleComment} className="mb-10" id="comment-form">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 mt-1">
                  {user?.avatar ? (
                    <img src={getImageUrl(user.avatar)} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ background: 'var(--g-brand)' }}>
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <textarea
                    id="comment-input"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share your thoughts about this story..."
                    rows={3}
                    className="input-field resize-none mb-3"
                  />
                  <div className="flex justify-end">
                    <button type="submit" id="post-comment-btn"
                      disabled={commentLoading || !commentText.trim()}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed py-2.5 px-6 text-sm">
                      {commentLoading ? 'Posting...' : 'Post Comment'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className={`mb-8 p-5 rounded-xl border text-center ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
              id="login-to-comment">
              <p className="text-sm mb-3">Please log in to leave a comment.</p>
              <Link to="/login" className="btn-primary text-sm py-2 px-5">Login to Comment</Link>
            </div>
          )}

          {/* Comment List */}
          <div className="space-y-6" id="comment-list">
            {comments.map((comment) => (
              <motion.div
                key={comment._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 p-5 rounded-2xl ${isDark ? 'bg-slate-800/50' : 'bg-slate-50'}`}
                id={`comment-${comment._id}`}
              >
                <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
                  {comment.user?.avatar ? (
                    <img src={getImageUrl(comment.user.avatar)} alt={comment.user.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: 'var(--g-brand)' }}>
                      {comment.user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <span className="font-semibold text-sm">{comment.user?.name}</span>
                      <span className={`text-xs ml-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        {timeAgo(comment.createdAt)}
                      </span>
                    </div>
                    {(user?._id === comment.user?._id || user?._id === blog.author?._id) && (
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        id={`delete-comment-${comment._id}`}
                        className="text-red-400 hover:text-red-600 p-1 rounded transition-colors"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {comment.content}
                  </p>
                </div>
              </motion.div>
            ))}

            {comments.length === 0 && (
              <div className="text-center py-10" id="no-comments">
                <div className="text-4xl mb-3">💬</div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No comments yet. Be the first to share your thoughts!
                </p>
              </div>
            )}
          </div>
        </section>
        
        </div> {/* End of Right Side */}
        </div> {/* End of flex layout */}
      </article>

      {/* Related Blogs */}
      {relatedBlogs.length > 0 && (
        <section className={`py-16 ${isDark ? 'bg-slate-800/30' : 'bg-slate-50'}`} id="related-blogs">
          <div className="container max-w-5xl">
            <h2 className="text-2xl font-bold mb-8">Related Stories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedBlogs.map((blog, i) => (
                <BlogCard key={blog._id} blog={blog} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default SingleBlogPage;
