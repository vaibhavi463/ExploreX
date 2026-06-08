const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
      minlength: [100, 'Content must be at least 100 characters'],
    },
    excerpt: {
      type: String,
      maxlength: [300, 'Excerpt cannot exceed 300 characters'],
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Adventure',
        'Beach',
        'Mountain',
        'City',
        'Culture',
        'Food',
        'Budget',
        'Luxury',
        'Solo',
        'Family',
        'Road Trip',
        'Photography',
      ],
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    country: {
      type: String,
      trim: true,
      default: '',
    },
    tags: [{ type: String, trim: true }],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    readTime: {
      type: Number,
      default: 5, // minutes
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Generate slug from title before saving
blogSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
      + '-' + Date.now();
  }
  // Auto-generate excerpt from content
  if (this.isModified('content') && !this.excerpt) {
    this.excerpt = this.content.replace(/<[^>]*>/g, '').substring(0, 250) + '...';
  }
  // Calculate read time (avg 200 words/min)
  const wordCount = this.content.replace(/<[^>]*>/g, '').split(/\s+/).length;
  this.readTime = Math.ceil(wordCount / 200);
  next();
});

// Indexes for performance
blogSchema.index({ title: 'text', content: 'text', destination: 'text' });
blogSchema.index({ category: 1, country: 1, createdAt: -1 });
blogSchema.index({ author: 1 });
blogSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Blog', blogSchema);
