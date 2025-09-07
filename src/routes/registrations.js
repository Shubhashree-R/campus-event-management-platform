const express = require('express');
const router = express.Router();
const { 
    registerForEvent, 
    getStudentRegistrations, 
    getEventRegistrations, 
    cancelRegistration 
} = require('../controllers/registrationController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);

router.post('/', requireRole(['student']), registerForEvent);
router.get('/my-registrations', requireRole(['student']), getStudentRegistrations);
router.get('/event/:event_id', requireRole(['admin']), getEventRegistrations);
router.put('/:registration_id/cancel', requireRole(['student']), cancelRegistration);

module.exports = router;
