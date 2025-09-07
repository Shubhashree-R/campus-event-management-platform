const express = require('express');
const router = express.Router();

const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');

const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes below require authentication
router.use(authenticateToken);

// Create Event - Admin only
router.post('/', requireRole(['admin']), createEvent);

// Get all events - open to authenticated users
router.get('/', getAllEvents);

// Get event by ID
router.get('/:id', getEventById);

// Update Event - Admin only
router.put('/:id', requireRole(['admin']), updateEvent);

// Delete Event - Admin only
router.delete('/:id', requireRole(['admin']), deleteEvent);

module.exports = router;
