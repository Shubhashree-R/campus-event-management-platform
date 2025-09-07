// src/controllers/registrationController.js
const { query, initializeDatabase } = require('../config/database');

const registerForEvent = async (req, res) => {
    try {
        await initializeDatabase();
        const { event_id } = req.body;
        const student_id = req.user.user_id;

        const events = await query(
            `SELECT e.event_id, e.title, e.capacity, e.registration_deadline, e.status,
                COUNT(r.student_id) AS current_registrations
             FROM events e
             LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'registered'
             WHERE e.event_id = ? AND e.status = 'active'
             GROUP BY e.event_id`,
            [event_id]
        );

        if (events.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found or not active' });
        }

        const event = events[0];
        if (event.registration_deadline && new Date() > new Date(event.registration_deadline)) {
            return res.status(400).json({ success: false, message: 'Registration deadline has passed' });
        }

        const existingRegistrations = await query(
            'SELECT registration_id FROM registrations WHERE event_id = ? AND student_id = ?',
            [event_id, student_id]
        );

        if (existingRegistrations.length > 0) {
            return res.status(400).json({ success: false, message: 'Already registered for this event' });
        }

        const status = event.current_registrations >= event.capacity ? 'waitlisted' : 'registered';

        const result = await query(
            'INSERT INTO registrations (event_id, student_id, status) VALUES (?, ?, ?)',
            [event_id, student_id, status]
        );

        res.status(201).json({
            success: true,
            message: status === 'registered' ? 'Successfully registered for event' : 'Added to waitlist',
            data: { registration_id: result.insertId, event_title: event.title, status }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Error registering for event' });
    }
};

const getStudentRegistrations = async (req, res) => {
    try {
        await initializeDatabase();
        const student_id = req.user.user_id;

        const registrations = await query(
            `SELECT r.registration_id, r.status, r.registration_date,
                 e.event_id, e.title, e.event_type, e.event_date, e.event_time, e.venue,
                 CASE WHEN a.attendance_id IS NOT NULL THEN 'attended' ELSE 'not_attended' END AS attendance_status
             FROM registrations r
             JOIN events e ON r.event_id = e.event_id
             LEFT JOIN attendance a ON r.event_id = a.event_id AND r.student_id = a.student_id
             WHERE r.student_id = ?
             ORDER BY e.event_date DESC`,
            [student_id]
        );

        res.status(200).json({ success: true, data: registrations });
    } catch (error) {
        console.error('Get registrations error:', error);
        res.status(500).json({ success: false, message: 'Error fetching registrations' });
    }
};

const getEventRegistrations = async (req, res) => {
    try {
        await initializeDatabase();
        const { event_id } = req.params;

        const registrations = await query(
            `SELECT r.registration_id, r.status, r.registration_date,
                 u.user_id, u.name, u.email, u.student_id,
                 CASE WHEN a.attendance_id IS NOT NULL THEN 'attended' ELSE 'not_attended' END AS attendance_status
             FROM registrations r
             JOIN users u ON r.student_id = u.user_id
             LEFT JOIN attendance a ON r.event_id = a.event_id AND r.student_id = a.student_id
             WHERE r.event_id = ?
             ORDER BY r.registration_date ASC`,
            [event_id]
        );

        res.status(200).json({ success: true, data: registrations });
    } catch (error) {
        console.error('Get event registrations error:', error);
        res.status(500).json({ success: false, message: 'Error fetching event registrations' });
    }
};

const cancelRegistration = async (req, res) => {
    try {
        await initializeDatabase();
        const { registration_id } = req.params;
        const student_id = req.user.user_id;

        const registrations = await query(
            'SELECT event_id FROM registrations WHERE registration_id = ? AND student_id = ?',
            [registration_id, student_id]
        );

        if (registrations.length === 0) {
            return res.status(404).json({ success: false, message: 'Registration not found' });
        }

        await query(
            'UPDATE registrations SET status = "cancelled" WHERE registration_id = ?',
            [registration_id]
        );

        const waitlisted = await query(
            `SELECT registration_id FROM registrations
             WHERE event_id = ? AND status = 'waitlisted'
             ORDER BY registration_date ASC LIMIT 1`,
            [registrations[0].event_id]
        );

        if (waitlisted.length > 0) {
            await query(
                'UPDATE registrations SET status = "registered" WHERE registration_id = ?',
                [waitlisted[0].registration_id]
            );
        }

        res.status(200).json({ success: true, message: 'Registration cancelled successfully' });
    } catch (error) {
        console.error('Cancel registration error:', error);
        res.status(500).json({ success: false, message: 'Error cancelling registration' });
    }
};

module.exports = { registerForEvent, getStudentRegistrations, getEventRegistrations, cancelRegistration };
