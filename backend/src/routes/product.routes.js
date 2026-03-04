const express = require('express');
const router = express.Router();
const { getProducts, getLowStockProducts, getExpiringProducts, getProductById, createProduct, updateProduct, deleteProduct, restockProduct } = require('../controllers/product.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');

router.use(protect);

router.get('/', getProducts);
router.get('/low-stock', getLowStockProducts);
router.get('/expiring', getExpiringProducts);
router.get('/:id', getProductById);
router.post('/', requireRole('admin'), createProduct);
router.put('/:id', requireRole('admin'), updateProduct);
router.delete('/:id', requireRole('admin'), deleteProduct);
router.post('/:id/restock', restockProduct);

module.exports = router;
