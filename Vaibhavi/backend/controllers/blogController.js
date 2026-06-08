const Blog = require('../models/Blog');
const Comment = require('../models/Comment');

/**
 * @route   GET /api/blogs
 * @desc    Get all blogs with filtering, searching, sorting, and pagination
 * @access  Public
 */
const getBlogs = async (req, res, next) => {
  try {
    const {
      search, category, country, sortBy = 'newest',
      page = 1, limit = 9, featured,
    } = req.query;

    const filter = { isPublished: true };

    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Category filter
    if (category && category !== 'All') filter.category = category;

    // Country filter
    if (country && country !== 'All') filter.country = country;

    // Featured filter
    if (featured === 'true') filter.isFeatured = true;

    // Sort options
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      popular: { likes: -1 },
      views: { views: -1 },
    };
    const sort = sortOptions[sortBy] || sortOptions.newest;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .populate('author', 'name avatar')
        .lean(),
      Blog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      blogs,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/blogs/:id
 * @desc    Get a single blog by ID, increment views
 * @access  Public
 */
const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name avatar bio');

    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });

    // Get related blogs (same category, exclude current)
    const relatedBlogs = await Blog.find({
      category: blog.category,
      _id: { $ne: blog._id },
      isPublished: true,
    })
      .limit(3)
      .populate('author', 'name avatar')
      .lean();

    res.json({ success: true, blog, relatedBlogs });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/blogs
 * @desc    Create a new blog
 * @access  Private
 */
const createBlog = async (req, res, next) => {
  try {
    const { title, content, category, destination, country, tags, excerpt } = req.body;

    const blogData = {
      title,
      content,
      category,
      destination,
      country,
      tags: tags ? (
        Array.isArray(tags) ? tags :
        (typeof tags === 'string' && tags.startsWith('[')) ? JSON.parse(tags) :
        tags.split(',').map(t => t.trim()).filter(Boolean)
      ) : [],
      excerpt,
      author: req.user._id,
    };

    // Handle uploaded cover image
    if (req.file) {
      blogData.coverImage = req.file.path;
    }

    const blog = await Blog.create(blogData);
    await blog.populate('author', 'name avatar');

    res.status(201).json({ success: true, message: 'Blog created successfully!', blog });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/blogs/:id
 * @desc    Update a blog (owner only)
 * @access  Private
 */
const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });

    // Verify ownership
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this blog.' });
    }

    const updates = { ...req.body };
    if (updates.tags && typeof updates.tags === 'string') {
      if (updates.tags.startsWith('[')) {
        try { updates.tags = JSON.parse(updates.tags); } catch { updates.tags = []; }
      } else {
        updates.tags = updates.tags.split(',').map(t => t.trim()).filter(Boolean);
      }
    }
    if (req.file) {
      updates.coverImage = req.file.path;
    }

    const updatedBlog = await Blog.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('author', 'name avatar');

    res.json({ success: true, message: 'Blog updated successfully!', blog: updatedBlog });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/blogs/:id
 * @desc    Delete a blog (owner only)
 * @access  Private
 */
const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this blog.' });
    }

    await Blog.findByIdAndDelete(req.params.id);
    // Delete associated comments
    await Comment.deleteMany({ blog: req.params.id });

    res.json({ success: true, message: 'Blog deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/blogs/:id/like
 * @desc    Toggle like on a blog
 * @access  Private
 */
const toggleLike = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });

    const userId = req.user._id;
    const likeIndex = blog.likes.findIndex((id) => id.toString() === userId.toString());

    if (likeIndex === -1) {
      blog.likes.push(userId);
    } else {
      blog.likes.splice(likeIndex, 1);
    }

    await blog.save();

    res.json({
      success: true,
      liked: likeIndex === -1,
      likesCount: blog.likes.length,
      message: likeIndex === -1 ? 'Blog liked!' : 'Like removed.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/blogs/my
 * @desc    Get all blogs by logged-in user
 * @access  Private
 */
const getMyBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [blogs, total] = await Promise.all([
      Blog.find({ author: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Blog.countDocuments({ author: req.user._id }),
    ]);

    res.json({
      success: true,
      blogs,
      pagination: { total, page, pages: Math.ceil(total / limit), limit },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/blogs/upload-image
 * @desc    Upload a cover image
 * @access  Private
 */
const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded.' });
    }
    const imageUrl = req.file.path;
    res.json({ success: true, imageUrl, message: 'Image uploaded successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBlogs, getBlogById, createBlog, updateBlog, deleteBlog, toggleLike, getMyBlogs, uploadImage };
