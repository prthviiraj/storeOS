const express = require('express');
const router = express.Router();
const { getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier } = require('../controllers/supplier.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

router.use(protect);
router.get('/', getSuppliers);
router.get('/:id', getSupplierById);
router.post('/', requireRole('admin'), createSupplier);
router.put('/:id', requireRole('admin'), updateSupplier);
router.delete('/:id', requireRole('admin'), deleteSupplier);

module.exports = router;
