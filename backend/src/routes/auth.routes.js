const express = require('express');
const router = express.Router();
const { register, login, getProfile, getAllUsers, toggleUserStatus } = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.get('/users', protect, requireRole('admin'), getAllUsers);
router.put('/users/:id/toggle', protect, requireRole('admin'), toggleUserStatus);

module.exports = router;
