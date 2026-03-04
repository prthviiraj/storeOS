const express = require('express');
const router = express.Router();
const { createSale, getSales, getSaleById, downloadInvoice, getDailyReport, getMonthlyReport, getStats } = require('../controllers/sales.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.post('/', createSale);
router.get('/', getSales);
router.get('/stats', getStats);
router.get('/report/daily', getDailyReport);
router.get('/report/monthly', getMonthlyReport);
router.get('/:id', getSaleById);
router.get('/:id/invoice', downloadInvoice);

module.exports = router;
