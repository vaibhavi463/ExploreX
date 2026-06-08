const Comment = require('../models/Comment');
const Blog = require('../models/Blog');

/**
 * @route   GET /api/comments/:blogId
 * @desc    Get all comments for a blog
 * @access  Public
 */
const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ blog: req.params.blogId })
      .sort({ createdAt: -1 })
      .populate('user', 'name avatar');

    res.json({ success: true, comments, count: comments.length });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/comments
 * @desc    Add a comment to a blog
 * @access  Private
 */
const createComment = async (req, res, next) => {
  try {
    const { blogId, content } = req.body;

    if (!blogId || !content) {
      return res.status(400).json({ success: false, message: 'Blog ID and content are required.' });
    }

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });

    const comment = await Comment.create({ blog: blogId, user: req.user._id, content });
    await comment.populate('user', 'name avatar');

    res.status(201).json({ success: true, message: 'Comment added!', comment });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/comments/:id
 * @desc    Delete a comment (owner or blog author)
 * @access  Private
 */
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id).populate('blog', 'author');
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

    const isOwner = comment.user.toString() === req.user._id.toString();
    const isBlogAuthor = comment.blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isBlogAuthor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment.' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getComments, createComment, deleteComment };
