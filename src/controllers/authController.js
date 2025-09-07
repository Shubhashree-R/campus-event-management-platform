// src/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, initializeDatabase } = require('../config/database');

const generateToken = (userId, email, role) => {
    return jwt.sign({ userId, email, role }, process.env.JWT_SECRET, { expiresIn: '24h' });
};

const register = async (req, res) => {
    try {
        await initializeDatabase();
        const { name, email, password, role, college_id, student_id, phone } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({ success: false, message: 'Name, email, password, and role are required' });
        }

        const existingUser = await query('SELECT email FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ success: false, message: 'User with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await query(
            `INSERT INTO users (name, email, password, role, college_id, student_id, phone)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, role, college_id, student_id, phone]
        );

        const token = generateToken(result.insertId, email, role);
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: { userId: result.insertId, name, email, role, token }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Internal server error during registration' });
    }
};

const login = async (req, res) => {
    try {
        await initializeDatabase();
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const users = await query('SELECT user_id, name, email, password, role, college_id FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const user = users[0];
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = generateToken(user.user_id, user.email, user.role);
        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: { userId: user.user_id, name: user.name, email: user.email, role: user.role, college_id: user.college_id, token }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Internal server error during login' });
    }
};

module.exports = { register, login };
