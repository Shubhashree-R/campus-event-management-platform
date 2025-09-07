// src/controllers/reportController.js
const { query, initializeDatabase } = require('../config/database');

const getEventPopularityReport = async (req, res) => {
    try {
        await initializeDatabase();
        const { college_id, event_type, limit = 10 } = req.query;

        let sql = `
            SELECT e.event_id, e.title, e.event_type, e.event_date, e.venue, c.college_name,
                   COUNT(DISTINCT r.student_id) AS total_registrations,
                   COUNT(DISTINCT a.student_id) AS total_attendance,
                   CASE WHEN COUNT(DISTINCT r.student_id) > 0
                        THEN ROUND((COUNT(DISTINCT a.student_id) * 100.0 / COUNT(DISTINCT r.student_id)), 2)
                        ELSE 0 END AS attendance_percentage,
                   AVG(f.rating) AS average_rating,
                   COUNT(f.feedback_id) AS feedback_count
            FROM events e
            LEFT JOIN colleges c ON e.college_id = c.college_id
            LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'registered'
            LEFT JOIN attendance a ON e.event_id = a.event_id
            LEFT JOIN feedback f ON e.event_id = f.event_id
            WHERE e.status IN ('active', 'completed')
        `;

        const params = [];
        if (college_id) {
            sql += ' AND e.college_id = ?';
            params.push(college_id);
        }
        if (event_type) {
            sql += ' AND e.event_type = ?';
            params.push(event_type);
        }

        sql += `
            GROUP BY e.event_id
            ORDER BY total_registrations DESC, total_attendance DESC
            LIMIT ?
        `;
        params.push(parseInt(limit));

        const events = await query(sql, params);

        res.status(200).json({ success: true, data: { title: 'Event Popularity Report', events, total_events: events.length } });
    } catch (error) {
        console.error('Event popularity report error:', error);
        res.status(500).json({ success: false, message: 'Error generating event popularity report' });
    }
};

const getStudentParticipationReport = async (req, res) => {
    try {
        await initializeDatabase();
        const { college_id, limit = 10 } = req.query;

        let sql = `
            SELECT u.user_id, u.name, u.email, u.student_id, c.college_name,
                   COUNT(DISTINCT r.event_id) AS events_registered,
                   COUNT(DISTINCT a.event_id) AS events_attended,
                   CASE WHEN COUNT(DISTINCT r.event_id) > 0
                        THEN ROUND((COUNT(DISTINCT a.event_id) * 100.0 / COUNT(DISTINCT r.event_id)), 2)
                        ELSE 0 END AS attendance_rate,
                   AVG(f.rating) AS average_rating_given,
                   COUNT(f.feedback_id) AS feedback_given
            FROM users u
            LEFT JOIN colleges c ON u.college_id = c.college_id
            LEFT JOIN registrations r ON u.user_id = r.student_id AND r.status = 'registered'
            LEFT JOIN attendance a ON u.user_id = a.student_id
            LEFT JOIN feedback f ON u.user_id = f.student_id
            WHERE u.role = 'student'
        `;

        const params = [];
        if (college_id) {
            sql += ' AND u.college_id = ?';
            params.push(college_id);
        }

        sql += `
            GROUP BY u.user_id
            HAVING events_registered > 0
            ORDER BY events_attended DESC, events_registered DESC
            LIMIT ?
        `;
        params.push(parseInt(limit));

        const students = await query(sql, params);

        res.status(200).json({ success: true, data: { title: 'Student Participation Report', students, total_active_students: students.length } });
    } catch (error) {
        console.error('Student participation report error:', error);
        res.status(500).json({ success: false, message: 'Error generating student participation report' });
    }
};

const getTopActiveStudents = async (req, res) => {
    try {
        await initializeDatabase();
        const { college_id, limit = 3 } = req.query;

        let sql = `
            SELECT u.user_id, u.name, u.email, u.student_id, c.college_name,
                   COUNT(DISTINCT a.event_id) AS events_attended,
                   COUNT(DISTINCT r.event_id) AS events_registered,
                   ROUND(AVG(f.rating), 2) AS average_rating_given,
                   COUNT(f.feedback_id) AS feedback_count,
                   (COUNT(DISTINCT a.event_id) * 3 + COUNT(DISTINCT r.event_id) * 1 + COUNT(f.feedback_id) * 2) AS activity_score
            FROM users u
            LEFT JOIN colleges c ON u.college_id = c.college_id
            LEFT JOIN registrations r ON u.user_id = r.student_id AND r.status = 'registered'
            LEFT JOIN attendance a ON u.user_id = a.student_id
            LEFT JOIN feedback f ON u.user_id = f.student_id
            WHERE u.role = 'student'
        `;

        const params = [];
        if (college_id) {
            sql += ' AND u.college_id = ?';
            params.push(college_id);
        }

        sql += `
            GROUP BY u.user_id
            HAVING activity_score > 0
            ORDER BY activity_score DESC, events_attended DESC
            LIMIT ?
        `;
        params.push(parseInt(limit));

        const topStudents = await query(sql, params);

        res.status(200).json({ success: true, data: { title: 'Top 3 Most Active Students', students: topStudents } });
    } catch (error) {
        console.error('Top active students report error:', error);
        res.status(500).json({ success: false, message: 'Error generating top active students report' });
    }
};

const getEventTypeAnalysis = async (req, res) => {
    try {
        await initializeDatabase();
        const { college_id } = req.query;

        let sql = `
            SELECT e.event_type,
                   COUNT(DISTINCT e.event_id) AS total_events,
                   COUNT(DISTINCT r.student_id) AS total_registrations,
                   COUNT(DISTINCT a.student_id) AS total_attendance,
                   ROUND(AVG(f.rating), 2) AS average_rating,
                   COUNT(f.feedback_id) AS total_feedback,
                   CASE WHEN COUNT(DISTINCT r.student_id) > 0
                        THEN ROUND((COUNT(DISTINCT a.student_id) * 100.0 / COUNT(DISTINCT r.student_id)), 2)
                        ELSE 0 END AS average_attendance_rate
            FROM events e
            LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'registered'
            LEFT JOIN attendance a ON e.event_id = a.event_id
            LEFT JOIN feedback f ON e.event_id = f.event_id
            WHERE e.status IN ('active', 'completed')
        `;

        const params = [];
        if (college_id) {
            sql += ' AND e.college_id = ?';
            params.push(college_id);
        }

        sql += `
            GROUP BY e.event_type
            ORDER BY total_registrations DESC
        `;

        const eventTypes = await query(sql, params);

        res.status(200).json({ success: true, data: { title: 'Event Type Analysis Report', event_types: eventTypes } });
    } catch (error) {
        console.error('Event type analysis error:', error);
        res.status(500).json({ success: false, message: 'Error generating event type analysis report' });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        await initializeDatabase();
        const { college_id } = req.query;
        let whereClause = '';
        const params = [];

        if (college_id) {
            whereClause = 'WHERE e.college_id = ?';
            params.push(college_id);
        }

        const statsSql = `
            SELECT
                COUNT(DISTINCT e.event_id) AS total_events,
                COUNT(DISTINCT CASE WHEN e.status = 'active' THEN e.event_id END) AS active_events,
                COUNT(DISTINCT CASE WHEN e.status = 'completed' THEN e.event_id END) AS completed_events,
                COUNT(DISTINCT r.student_id) AS total_registered_students,
                COUNT(DISTINCT a.student_id) AS total_attended_students,
                COUNT(DISTINCT f.student_id) AS total_feedback_students,
                ROUND(AVG(f.rating), 2) AS overall_average_rating
            FROM events e
            LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'registered'
            LEFT JOIN attendance a ON e.event_id = a.event_id
            LEFT JOIN feedback f ON e.event_id = f.event_id
            ${whereClause}
        `;

        const stats = await query(statsSql, params);

        const eventsSql = `
            SELECT e.event_id, e.title, e.event_type, e.event_date,
                   COUNT(DISTINCT r.student_id) AS registrations
            FROM events e
            LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'registered'
            ${whereClause}
            GROUP BY e.event_id
            ORDER BY e.created_at DESC
            LIMIT 5
        `;

        const recentEvents = await query(eventsSql, params);

        res.status(200).json({ success: true, data: { title: 'Dashboard Statistics', overview: stats[0], recent_events: recentEvents } });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Error generating dashboard statistics' });
    }
};

module.exports = {
    getEventPopularityReport,
    getStudentParticipationReport,
    getTopActiveStudents,
    getEventTypeAnalysis,
    getDashboardStats
};
