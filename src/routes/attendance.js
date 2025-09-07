const express = require('express');
const router = express.Router();
const { 
    markAttendance, 
    getEventAttendance, 
    updateAttendanceStatus 
} = require('../controllers/attendanceController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);
router.use(requireRole(['admin'])); // Only admin can manage attendance

router.post('/mark', markAttendance);
router.get('/event/:event_id', getEventAttendance);
router.put('/:attendance_id', updateAttendanceStatus);

module.exports = router;
