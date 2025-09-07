const express = require('express');
const router = express.Router();
const { 
    getEventPopularityReport,
    getStudentParticipationReport,
    getTopActiveStudents,
    getEventTypeAnalysis,
    getDashboardStats
} = require('../controllers/reportController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);
router.use(requireRole(['admin'])); // Only admin can access reports

router.get('/event-popularity', getEventPopularityReport);
router.get('/student-participation', getStudentParticipationReport);
router.get('/top-active-students', getTopActiveStudents);
router.get('/event-type-analysis', getEventTypeAnalysis);
router.get('/dashboard', getDashboardStats);

module.exports = router;
