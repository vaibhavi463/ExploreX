const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const path = require('path');

// Configure Cloudinary explicitly if URL is not parsed automatically
// If CLOUDINARY_URL is in the environment, cloudinary automatically configures itself.
// However, since the user might set it directly, we ensure it's loaded.
if (process.env.CLOUDINARY_URL) {
  // Automatically handled by cloudinary SDK, but we can log for debugging
  console.log('Using Cloudinary for image storage');
} else {
  console.warn('WARNING: CLOUDINARY_URL not found in environment variables. Image uploads will fail.');
}

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'explorex', // Cloudinary folder name
    allowed_formats: ['jpeg', 'jpg', 'png', 'gif', 'webp', 'svg'],
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg/;
  const mimeOk = allowedTypes.test(file.mimetype);
  const extOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (mimeOk && extOk) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, gif, webp, svg) are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

module.exports = upload;
