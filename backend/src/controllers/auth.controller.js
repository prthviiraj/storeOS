const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register
const register = async (req, res) => {
    const { name, email, password, role, phone } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, role, phone });
    res.status(201).json({ user, token: generateToken(user._id) });
};

// POST /api/auth/login
const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account deactivated' });
    res.json({ user, token: generateToken(user._id) });
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
    res.json(req.user);
};

// GET /api/auth/users (admin only)
const getAllUsers = async (req, res) => {
    const users = await User.find().sort('-createdAt');
    res.json(users);
};

// PUT /api/auth/users/:id/toggle
const toggleUserStatus = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json(user);
};

module.exports = { register, login, getProfile, getAllUsers, toggleUserStatus };
