const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getUserBlogs } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/multerConfig');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, upload.single('avatar'), updateProfile);
router.get('/:id/blogs', getUserBlogs);

module.exports = router;
