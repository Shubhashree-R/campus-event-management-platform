const { query } = require('../config/database');

async function createEvent(req, res) {
  try {
    const {
      title,
      description,
      event_type,
      event_date,
      event_time,
      duration,
      venue,
      capacity,
      registration_deadline,
    } = req.body;

    const created_by = req.user.user_id;
    const college_id = req.user.college_id;

    if (!title || !event_type || !event_date || !event_time || !venue) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const sql = `
      INSERT INTO events 
      (title, description, event_type, event_date, event_time, duration, venue, capacity, college_id, created_by, registration_deadline)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      title,
      description,
      event_type,
      event_date,
      event_time,
      duration || null,
      venue,
      capacity || 100,
      college_id,
      created_by,
      registration_deadline || null,
    ];

    const result = await query(sql, params);
    res.status(201).json({ success: true, data: { event_id: result.insertId, title } });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function getAllEvents(req, res) {
  try {
    const { event_type, college_id, status = 'active' } = req.query;

    let sql = `
      SELECT e.*, u.name AS creator_name, c.college_name,
        COUNT(DISTINCT r.student_id) AS registration_count,
        COUNT(DISTINCT a.student_id) AS attendance_count
      FROM events e
      LEFT JOIN users u ON e.created_by = u.user_id
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'registered'
      LEFT JOIN attendance a ON e.event_id = a.event_id
      WHERE e.status = ?
    `;

    const params = [status];

    if (event_type) {
      sql += ' AND e.event_type = ?';
      params.push(event_type);
    }

    if (college_id) {
      sql += ' AND e.college_id = ?';
      params.push(college_id);
    }

    sql += ' GROUP BY e.event_id ORDER BY e.event_date DESC';

    const events = await query(sql, params);
    res.status(200).json({ success: true, data: events });
  } catch (error) {
    console.error('Error getting events:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function getEventById(req, res) {
  try {
    const event_id = req.params.id;

    const sql = `
      SELECT e.*, u.name AS creator_name, c.college_name,
        COUNT(DISTINCT r.student_id) AS registration_count,
        COUNT(DISTINCT a.student_id) AS attendance_count,
        AVG(f.rating) AS average_rating
      FROM events e
      LEFT JOIN users u ON e.created_by = u.user_id
      LEFT JOIN colleges c ON e.college_id = c.college_id
      LEFT JOIN registrations r ON e.event_id = r.event_id AND r.status = 'registered'
      LEFT JOIN attendance a ON e.event_id = a.event_id
      LEFT JOIN feedback f ON e.event_id = f.event_id
      WHERE e.event_id = ?
      GROUP BY e.event_id
    `;

    const events = await query(sql, [event_id]);
    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.status(200).json({ success: true, data: events[0] });
  } catch (error) {
    console.error('Error getting event by id:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function updateEvent(req, res) {
  try {
    const event_id = req.params.id;
    const updates = req.body;
    const user_id = req.user.user_id;

    const checkSql = 'SELECT created_by FROM events WHERE event_id = ?';
    const events = await query(checkSql, [event_id]);
    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (events[0].created_by !== user_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to update this event' });
    }

    const allowedFields = [
      'title',
      'description',
      'event_type',
      'event_date',
      'event_time',
      'duration',
      'venue',
      'capacity',
      'status',
      'registration_deadline',
    ];

    const fields = [];
    const params = [];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        fields.push(`${field} = ?`);
        params.push(updates[field]);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    const sql = `UPDATE events SET ${fields.join(', ')} WHERE event_id = ?`;
    params.push(event_id);

    await query(sql, params);
    res.status(200).json({ success: true, message: 'Event updated successfully' });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function deleteEvent(req, res) {
  try {
    const event_id = req.params.id;
    const user_id = req.user.user_id;

    const checkSql = 'SELECT created_by FROM events WHERE event_id = ?';
    const events = await query(checkSql, [event_id]);
    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (events[0].created_by !== user_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this event' });
    }

    await query('DELETE FROM events WHERE event_id = ?', [event_id]);
    res.status(200).json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
