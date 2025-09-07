// src/controllers/attendanceController.js
const { query, initializeDatabase } = require('../config/database');

const markAttendance = async (req, res) => {
    try {
        await initializeDatabase();
        const { event_id, student_ids } = req.body;
        const studentsToMark = Array.isArray(student_ids) ? student_ids : [student_ids];

        const events = await query('SELECT event_id, title FROM events WHERE event_id = ?', [event_id]);
        if (events.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        const results = [];
        for (const student_id of studentsToMark) {
            const registrations = await query(
                'SELECT registration_id FROM registrations WHERE event_id = ? AND student_id = ? AND status = "registered"',
                [event_id, student_id]
            );

            if (registrations.length === 0) {
                results.push({ student_id, success: false, message: 'Student not registered for this event' });
                continue;
            }

            const existingAttendance = await query(
                'SELECT attendance_id FROM attendance WHERE event_id = ? AND student_id = ?',
                [event_id, student_id]
            );

            if (existingAttendance.length > 0) {
                results.push({ student_id, success: false, message: 'Attendance already marked' });
                continue;
            }

            const result = await query(
                'INSERT INTO attendance (event_id, student_id) VALUES (?, ?)',
                [event_id, student_id]
            );

            results.push({ student_id, success: true, attendance_id: result.insertId, message: 'Attendance marked successfully' });
        }
        res.status(200).json({ success: true, message: 'Attendance processing completed', data: results });
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ success: false, message: 'Error marking attendance' });
    }
};

const getEventAttendance = async (req, res) => {
    try {
        await initializeDatabase();
        const { event_id } = req.params;

        const attendance = await query(
            `SELECT a.attendance_id, a.check_in_time, a.check_out_time, a.status,
                    u.user_id, u.name, u.email, u.student_id
             FROM attendance a
             JOIN users u ON a.student_id = u.user_id
             WHERE a.event_id = ?
             ORDER BY a.check_in_time ASC`,
            [event_id]
        );

        const totalRegistrations = await query(
            'SELECT COUNT(*) AS total FROM registrations WHERE event_id = ? AND status = "registered"',
            [event_id]
        );

        const totalAttended = attendance.length;
        const totalRegistered = totalRegistrations[0]?.total || 0;
        const attendancePercentage = totalRegistered > 0 ? ((totalAttended / totalRegistered) * 100).toFixed(2) : 0;

        res.status(200).json({
            success: true,
            data: {
                attendance_records: attendance,
                total_attended: totalAttended,
                total_registered: totalRegistered,
                attendance_percentage: attendancePercentage
            }
        });
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({ success: false, message: 'Error fetching attendance' });
    }
};

const updateAttendanceStatus = async (req, res) => {
    try {
        await initializeDatabase();
        const { attendance_id } = req.params;
        const { status, check_out_time } = req.body;

        const validStatuses = ['present', 'absent', 'late'];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status. Must be: present, absent, or late' });
        }

        const fields = [];
        const params = [];
        if (status) {
            fields.push('status = ?');
            params.push(status);
        }
        if (check_out_time) {
            fields.push('check_out_time = ?');
            params.push(check_out_time);
        }
        if (fields.length === 0) {
            return res.status(400).json({ success: false, message: 'No valid fields to update' });
        }

        params.push(attendance_id);
        await query(`UPDATE attendance SET ${fields.join(', ')} WHERE attendance_id = ?`, params);

        res.status(200).json({ success: true, message: 'Attendance updated successfully' });
    } catch (error) {
        console.error('Update attendance error:', error);
        res.status(500).json({ success: false, message: 'Error updating attendance' });
    }
};

module.exports = { markAttendance, getEventAttendance, updateAttendanceStatus };
