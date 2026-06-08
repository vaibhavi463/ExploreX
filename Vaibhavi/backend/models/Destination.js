const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
      unique: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    continent: {
      type: String,
      enum: ['Asia', 'Europe', 'Americas', 'Africa', 'Oceania', 'Antarctica'],
      default: 'Asia',
    },
    image: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    attractions: [
      {
        name: { type: String, trim: true },
        description: { type: String, trim: true },
      },
    ],
    bestTimeToVisit: {
      type: String,
      default: '',
    },
    travelTips: [{ type: String, trim: true }],
    climate: {
      type: String,
      default: '',
    },
    currency: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    blogCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', country: 'text', description: 'text' });
destinationSchema.index({ country: 1, continent: 1 });
destinationSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Destination', destinationSchema);
