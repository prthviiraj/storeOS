const express = require('express');
const router = express.Router();
const { getEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee } = require('../controllers/employee.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

router.use(protect);
// Supervisors can view and manage employees (except deactivate — admin only)
router.get('/', requireRole('admin', 'supervisor'), getEmployees);
router.get('/:id', requireRole('admin', 'supervisor'), getEmployeeById);
router.post('/', requireRole('admin', 'supervisor'), createEmployee);
router.put('/:id', requireRole('admin', 'supervisor'), updateEmployee);
router.put('/:id/deactivate', requireRole('admin'), deleteEmployee);

module.exports = router;
