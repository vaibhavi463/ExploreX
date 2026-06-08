const express = require('express');
const router = express.Router();
const {
  getBlogs, getBlogById, createBlog, updateBlog,
  deleteBlog, toggleLike, getMyBlogs, uploadImage,
} = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/multerConfig');

// Public routes
router.get('/', getBlogs);

// Private routes (must come before /:id to avoid conflict)
router.get('/my', protect, getMyBlogs);
router.post('/upload-image', protect, upload.single('image'), uploadImage);

// Public single blog (increments views)
router.get('/:id', getBlogById);

// Private blog CRUD
router.post('/', protect, upload.single('coverImage'), createBlog);
router.put('/:id', protect, upload.single('coverImage'), updateBlog);
router.delete('/:id', protect, deleteBlog);
router.post('/:id/like', protect, toggleLike);

module.exports = router;
