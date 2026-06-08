const Destination = require('../models/Destination');

/**
 * @route   GET /api/destinations
 * @desc    Get all destinations with optional filters
 * @access  Public
 */
const getDestinations = async (req, res, next) => {
  try {
    const { search, continent, country, featured, page = 1, limit = 12 } = req.query;
    const filter = {};

    if (search) filter.$text = { $search: search };
    if (continent && continent !== 'All') filter.continent = continent;
    if (country && country !== 'All') filter.country = country;
    if (featured === 'true') filter.isFeatured = true;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [destinations, total] = await Promise.all([
      Destination.find(filter).sort({ isFeatured: -1, name: 1 }).skip(skip).limit(limitNum).lean(),
      Destination.countDocuments(filter),
    ]);

    res.json({
      success: true,
      destinations,
      pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum), limit: limitNum },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/destinations/:id
 * @desc    Get a single destination by ID
 * @access  Public
 */
const getDestinationById = async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) return res.status(404).json({ success: false, message: 'Destination not found.' });
    res.json({ success: true, destination });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/destinations
 * @desc    Create a new destination
 * @access  Private
 */
const createDestination = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) data.image = req.file.path;
    if (data.attractions && typeof data.attractions === 'string') {
      try { data.attractions = JSON.parse(data.attractions); } catch { data.attractions = []; }
    }
    if (data.travelTips && typeof data.travelTips === 'string') {
      try { data.travelTips = JSON.parse(data.travelTips); } catch { data.travelTips = []; }
    }

    const destination = await Destination.create(data);
    res.status(201).json({ success: true, message: 'Destination created!', destination });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/destinations/:id
 * @desc    Update a destination
 * @access  Private (Admin)
 */
const updateDestination = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) data.image = req.file.path;

    const destination = await Destination.findByIdAndUpdate(req.params.id, data, {
      new: true, runValidators: true,
    });
    if (!destination) return res.status(404).json({ success: false, message: 'Destination not found.' });

    res.json({ success: true, message: 'Destination updated!', destination });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDestinations, getDestinationById, createDestination, updateDestination };
