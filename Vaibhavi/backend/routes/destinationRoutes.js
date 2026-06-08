const express = require('express');
const router = express.Router();
const {
  getDestinations, getDestinationById, createDestination, updateDestination,
} = require('../controllers/destinationController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/multerConfig');

router.get('/', getDestinations);
router.get('/:id', getDestinationById);
router.post('/', protect, upload.single('image'), createDestination);
router.put('/:id', protect, upload.single('image'), updateDestination);

module.exports = router;
