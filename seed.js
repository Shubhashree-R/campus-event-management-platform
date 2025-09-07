const bcrypt = require('bcryptjs');
const { query, initializeDatabase } = require('./src/config/database');

async function seedTestData() {
    try {
        await initializeDatabase();

        // Insert test college
        await query(`INSERT INTO colleges (college_name, college_code, city, state) VALUES (?, ?, ?, ?)`, ['Test University', 'TU001', 'Test City', 'Test State']);
      
        // Insert admin user with hashed password
        const adminPassword = await bcrypt.hash('admin123', 10);
        await query(`INSERT INTO users (name, email, password, role, college_id) VALUES (?, ?, ?, ?, ?)`,
            ['Admin User', 'admin@test.edu', adminPassword, 'admin', 1]);

        // Insert students
        const studentPassword = await bcrypt.hash('student123', 10);
        const students = [
            ['John Doe', 'john@test.edu', 'STU001'],
            ['Jane Smith', 'jane@test.edu', 'STU002'],
            ['Bob Johnson', 'bob@test.edu', 'STU003']
        ];
        for (const [name, email, studentId] of students) {
            await query(`INSERT INTO users (name, email, password, role, college_id, student_id) VALUES (?, ?, ?, 'student', 1, ?)`,
                [name, email, studentPassword, studentId]);
        }

        // Insert events
        const events = [
            ['Tech Hackathon', 'Annual hackathon event', 'hackathon', '2025-10-15', '09:00:00', 480, 'Main Auditorium', 1, 1],
            ['React Workshop', 'Learn React basics', 'workshop', '2025-09-20', '14:00:00', 180, 'Computer Lab 1', 1, 1],
            ['AI Talk', 'Future of AI', 'tech_talk', '2025-09-25', '16:00:00', 120, 'Conference Hall', 1, 1]
        ];
        for (const e of events) {
            await query(
                `INSERT INTO events
                (title, description, event_type, event_date, event_time, duration, venue, college_id, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, e);
        }

        console.log('✅ Test data seeded successfully!');
    } catch (err) {
        console.error('❌ Error seeding test data:', err);
    }
}

seedTestData();
