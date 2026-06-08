const User = require('../models/User');
const Blog = require('../models/Blog');

/**
 * @route   GET /api/users/profile
 * @desc    Get authenticated user's profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, avatar } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (avatar !== undefined) updates.avatar = avatar;

    // Handle uploaded avatar
    if (req.file) {
      updates.avatar = req.file.path;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Profile updated successfully!', user });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/users/:id/blogs
 * @desc    Get all blogs by a specific user
 * @access  Public
 */
const getUserBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const blogs = await Blog.find({ author: req.params.id, isPublished: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'name avatar');

    const total = await Blog.countDocuments({ author: req.params.id, isPublished: true });

    res.json({
      success: true,
      user: { _id: user._id, name: user.name, avatar: user.avatar, bio: user.bio },
      blogs,
      pagination: { total, page, pages: Math.ceil(total / limit), limit },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getUserBlogs };
