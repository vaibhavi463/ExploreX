import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  FiUpload, FiX, FiArrowLeft, FiSave, FiBold, FiItalic,
  FiList, FiCode, FiImage, FiAlignLeft,
} from 'react-icons/fi';
import { blogApi } from '../api';
import { useTheme } from '../context/ThemeContext';
import { getImageUrl } from '../utils/helpers';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

const CATEGORIES = ['Adventure', 'Beach', 'Mountain', 'City', 'Culture', 'Food', 'Budget', 'Luxury', 'Solo', 'Family', 'Road Trip', 'Photography'];

const BlogEditorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const isEditing = !!id;
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    category: '',
    destination: '',
    country: '',
    tags: '',
    excerpt: '',
  });
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [errors, setErrors] = useState({});

  const editor = useEditor({
    extensions: [StarterKit],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose-blog min-h-[300px] focus:outline-none',
      },
    },
  });

  // Fetch blog data if editing
  useEffect(() => {
    if (!isEditing || !editor) return;
    const fetchBlog = async () => {
      try {
        const { data } = await blogApi.getBlogById(id);
        const blog = data.blog;
        setForm({
          title: blog.title,
          category: blog.category,
          destination: blog.destination,
          country: blog.country || '',
          tags: blog.tags?.join(', ') || '',
          excerpt: blog.excerpt || '',
        });
        setCoverPreview(getImageUrl(blog.coverImage));
        editor.commands.setContent(blog.content);
      } catch {
        toast.error('Failed to load blog data.');
      } finally {
        setFetching(false);
      }
    };
    fetchBlog();
  }, [id, isEditing, editor]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Only image files allowed.'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be less than 5MB.'); return; }
    setCoverImage(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const errs = {};
    if (!form.title || form.title.length < 5) errs.title = 'Title must be at least 5 characters';
    if (!form.category) errs.category = 'Category is required';
    if (!form.destination) errs.destination = 'Destination is required';
    const content = editor?.getHTML();
    if (!content || content === '<p></p>' || content.replace(/<[^>]*>/g, '').length < 100) {
      errs.content = 'Content must be at least 100 characters';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) { toast.error('Please fix the errors.'); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      formData.append('content', editor.getHTML());
      if (coverImage) formData.append('coverImage', coverImage);

      if (isEditing) {
        await blogApi.updateBlog(id, formData);
        toast.success('Blog updated successfully!');
      } else {
        const { data } = await blogApi.createBlog(formData);
        toast.success('Blog published successfully!');
        navigate(`/blogs/${data.blog._id}`);
        return;
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save blog.');
    } finally {
      setLoading(false);
    }
  };

  const ToolbarButton = ({ onClick, active, children, title }) => (
    <button type="button" onClick={onClick} title={title}
      className={`p-2 rounded-lg transition-all ${
        active
          ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
          : isDark ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
      }`}>
      {children}
    </button>
  );

  if (fetching) {
    return (
      <div className="pt-28 container py-12 space-y-6">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{isEditing ? 'Edit Blog' : 'Write New Blog'} — ExploreX</title>
      </Helmet>

      <div className="pt-20 pb-16 min-h-screen" id="blog-editor-page">
        {/* Header */}
        <div className={`py-6 border-b shadow-sm mb-8 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="container flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate(-1)} id="editor-back-btn"
                className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <FiArrowLeft size={18} />
              </button>
              <div>
                <h1 className="text-2xl font-black">
                  {isEditing ? '✏️ Edit Story' : '✍️ Write New Story'}
                </h1>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {isEditing ? 'Update your travel story' : 'Share your adventure with the world'}
                </p>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              disabled={loading}
              id="save-blog-btn"
              className="btn-primary disabled:opacity-60"
            >
              <FiSave size={16} />
              {loading ? 'Saving...' : isEditing ? 'Update Story' : 'Publish Story'}
            </button>
          </div>
        </div>

        <div className="container max-w-5xl">
          <form onSubmit={handleSubmit} id="blog-editor-form" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Title */}
                <div>
                  <input
                    id="blog-title-input"
                    type="text"
                    value={form.title}
                    onChange={(e) => { setForm({ ...form, title: e.target.value }); setErrors({ ...errors, title: '' }); }}
                    placeholder="Your captivating story title..."
                    className={`input-field text-xl font-bold py-4 ${errors.title ? 'border-red-400' : ''}`}
                  />
                  {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                </div>

                {/* Cover Image */}
                <div>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" id="cover-image-input" />
                  {coverPreview ? (
                    <div className="relative rounded-2xl overflow-hidden">
                      <img src={coverPreview} alt="Cover preview" className="w-full h-56 object-cover" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <button type="button" onClick={() => fileRef.current?.click()} id="change-cover-btn"
                          className="bg-white text-slate-900 px-4 py-2 rounded-xl font-semibold text-sm mr-2">
                          Change Image
                        </button>
                        <button type="button" onClick={() => { setCoverImage(null); setCoverPreview(''); }} id="remove-cover-btn"
                          className="bg-red-500 text-white px-4 py-2 rounded-xl font-semibold text-sm">
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileRef.current?.click()} id="upload-cover-btn"
                      className={`w-full h-48 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-3 transition-colors ${
                        isDark ? 'border-slate-600 hover:border-blue-400 bg-slate-800/50' : 'border-slate-300 hover:border-blue-400 bg-slate-50'
                      }`}>
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(37,99,235,0.1)' }}>
                        <FiUpload className="text-blue-500" size={24} />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">Upload Cover Image</p>
                        <p className="text-xs text-slate-400">PNG, JPG, WebP up to 5MB</p>
                      </div>
                    </button>
                  )}
                </div>

                {/* Excerpt */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Excerpt <span className="text-slate-400 font-normal">(optional — short summary)</span></label>
                  <textarea
                    id="blog-excerpt-input"
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="A brief description of your story..."
                    rows={2}
                    className="input-field resize-none"
                  />
                </div>

                {/* Rich Text Editor */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Story Content *</label>
                  <div className={`rounded-2xl border overflow-hidden ${
                    errors.content ? 'border-red-400' : isDark ? 'border-slate-700' : 'border-slate-200'
                  }`}>
                    {/* Toolbar */}
                    <div className={`flex flex-wrap gap-1 p-2 border-b ${isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}
                      id="editor-toolbar">
                      <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor?.isActive('bold')} title="Bold">
                        <FiBold size={15} />
                      </ToolbarButton>
                      <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor?.isActive('italic')} title="Italic">
                        <FiItalic size={15} />
                      </ToolbarButton>
                      <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor?.isActive('heading', { level: 2 })} title="Heading 2">
                        <span className="text-xs font-bold">H2</span>
                      </ToolbarButton>
                      <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor?.isActive('heading', { level: 3 })} title="Heading 3">
                        <span className="text-xs font-bold">H3</span>
                      </ToolbarButton>
                      <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor?.isActive('bulletList')} title="Bullet List">
                        <FiList size={15} />
                      </ToolbarButton>
                      <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor?.isActive('blockquote')} title="Blockquote">
                        <FiAlignLeft size={15} />
                      </ToolbarButton>
                      <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor?.isActive('code')} title="Code">
                        <FiCode size={15} />
                      </ToolbarButton>
                    </div>
                    {/* Editor */}
                    <div className={`min-h-[320px] ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
                      <EditorContent editor={editor} id="blog-content-editor" />
                    </div>
                  </div>
                  {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content}</p>}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-5">
                {/* Category */}
                <div className="card p-5" id="category-card">
                  <label className="block text-sm font-bold mb-3">Category *</label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        id={`cat-btn-${cat.toLowerCase()}`}
                        onClick={() => { setForm({ ...form, category: cat }); setErrors({ ...errors, category: '' }); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                          form.category === cat
                            ? 'border-blue-500 bg-blue-500 text-white'
                            : isDark
                            ? 'border-slate-600 hover:border-blue-400 text-slate-300'
                            : 'border-slate-200 hover:border-blue-300 text-slate-600'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  {errors.category && <p className="text-red-500 text-xs mt-2">{errors.category}</p>}
                </div>

                {/* Location */}
                <div className="card p-5" id="location-card">
                  <h3 className="font-bold text-sm mb-4">Location</h3>
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="dest-input" className="block text-xs font-semibold mb-1.5 text-slate-500 uppercase">Destination *</label>
                      <input
                        id="dest-input"
                        type="text"
                        value={form.destination}
                        onChange={(e) => { setForm({ ...form, destination: e.target.value }); setErrors({ ...errors, destination: '' }); }}
                        placeholder="e.g. Santorini"
                        className={`input-field text-sm py-2.5 ${errors.destination ? 'border-red-400' : ''}`}
                      />
                      {errors.destination && <p className="text-red-500 text-xs mt-1">{errors.destination}</p>}
                    </div>
                    <div>
                      <label htmlFor="country-input" className="block text-xs font-semibold mb-1.5 text-slate-500 uppercase">Country</label>
                      <input
                        id="country-input"
                        type="text"
                        value={form.country}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        placeholder="e.g. Greece"
                        className="input-field text-sm py-2.5"
                      />
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="card p-5" id="tags-card">
                  <label htmlFor="tags-input" className="block font-bold text-sm mb-3">Tags</label>
                  <input
                    id="tags-input"
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    placeholder="adventure, sunset, beach..."
                    className="input-field text-sm"
                  />
                  <p className="text-xs text-slate-400 mt-2">Separate tags with commas</p>
                </div>

                {/* Publish Button */}
                <button
                  type="submit"
                  disabled={loading}
                  id="publish-btn"
                  className="btn-primary w-full justify-center py-4 text-base disabled:opacity-60"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {isEditing ? 'Updating...' : 'Publishing...'}
                    </span>
                  ) : (
                    <>
                      <FiSave size={18} />
                      {isEditing ? 'Update Story' : '🚀 Publish Story'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default BlogEditorPage;
