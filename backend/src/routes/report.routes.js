const express = require('express');
const router = express.Router();
const { exportSalesReport, exportInventoryReport } = require('../controllers/report.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);
router.get('/export/sales', exportSalesReport);
router.get('/export/inventory', exportInventoryReport);

module.exports = router;
