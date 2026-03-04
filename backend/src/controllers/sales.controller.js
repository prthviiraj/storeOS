const Sale = require('../models/Sale');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const Customer = require('../models/Customer');
const { generateInvoicePDF } = require('../utils/generateInvoice');

// POST /api/sales
const createSale = async (req, res) => {
    const { customer, items, discount, paymentMethod } = req.body;

    let subtotal = 0;
    let gstTotal = 0;
    const processedItems = [];

    for (const item of items) {
        const product = await Product.findById(item.product);
        if (!product) return res.status(404).json({ message: `Product ${item.product} not found` });
        if (product.stockQuantity < item.quantity) {
            return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
        }

        const itemGst = (product.sellingPrice * product.gst) / 100;
        const itemTotal = (product.sellingPrice + itemGst) * item.quantity;

        subtotal += product.sellingPrice * item.quantity;
        gstTotal += itemGst * item.quantity;

        processedItems.push({
            product: product._id,
            productName: product.name,
            quantity: item.quantity,
            price: product.sellingPrice,
            gst: product.gst,
            total: itemTotal,
        });

        // Deduct stock
        product.stockQuantity -= item.quantity;
        await product.save();

        // Log stock change
        await StockLog.create({
            product: product._id,
            type: 'sale',
            quantity: -item.quantity,
            performedBy: req.user._id,
        });
    }

    const grandTotal = subtotal + gstTotal - (discount || 0);

    const sale = await Sale.create({
        customer,
        items: processedItems,
        subtotal,
        discount: discount || 0,
        gstTotal,
        grandTotal,
        paymentMethod,
        processedBy: req.user._id,
    });

    // Update customer loyalty points
    if (customer) {
        await Customer.findByIdAndUpdate(customer, {
            $inc: { loyaltyPoints: Math.floor(grandTotal / 100), totalPurchases: grandTotal }
        });
    }

    await sale.populate('customer', 'name phone');
    await sale.populate('processedBy', 'name');

    res.status(201).json(sale);
};

// GET /api/sales
const getSales = async (req, res) => {
    const { startDate, endDate, limit = 50 } = req.query;
    let filter = {};
    if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate + 'T23:59:59');
    }

    const sales = await Sale.find(filter)
        .populate('customer', 'name phone')
        .populate('processedBy', 'name')
        .sort('-createdAt')
        .limit(Number(limit));
    res.json(sales);
};

// GET /api/sales/:id
const getSaleById = async (req, res) => {
    const sale = await Sale.findById(req.params.id)
        .populate('customer', 'name phone email address')
        .populate('processedBy', 'name')
        .populate('items.product', 'name barcode');
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
};

// GET /api/sales/:id/invoice
const downloadInvoice = async (req, res) => {
    const sale = await Sale.findById(req.params.id)
        .populate('customer', 'name phone email address')
        .populate('processedBy', 'name')
        .populate('items.product', 'name barcode');
    if (!sale) return res.status(404).json({ message: 'Sale not found' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${sale.invoiceNumber}.pdf`);
    generateInvoicePDF(sale, res);
};

// GET /api/sales/report/daily
const getDailyReport = async (req, res) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const result = await Sale.aggregate([
        { $match: { createdAt: { $gte: today, $lt: tomorrow } } },
        { $group: { _id: null, totalRevenue: { $sum: '$grandTotal' }, totalSales: { $sum: 1 }, totalItems: { $sum: { $size: '$items' } } } }
    ]);

    res.json(result[0] || { totalRevenue: 0, totalSales: 0, totalItems: 0 });
};

// GET /api/sales/report/monthly
const getMonthlyReport = async (req, res) => {
    const { months = 6 } = req.query;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - Number(months));
    startDate.setDate(1);

    const result = await Sale.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
            $group: {
                _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                revenue: { $sum: '$grandTotal' },
                profit: { $sum: { $subtract: ['$grandTotal', '$gstTotal'] } },
                count: { $sum: 1 }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json(result);
};

// GET /api/sales/stats
const getStats = async (req, res) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayStats, totalStats, topProducts] = await Promise.all([
        Sale.aggregate([
            { $match: { createdAt: { $gte: today } } },
            { $group: { _id: null, revenue: { $sum: '$grandTotal' }, count: { $sum: 1 } } }
        ]),
        Sale.aggregate([
            { $group: { _id: null, revenue: { $sum: '$grandTotal' }, count: { $sum: 1 } } }
        ]),
        Sale.aggregate([
            { $unwind: '$items' },
            { $group: { _id: '$items.product', name: { $first: '$items.productName' }, totalSold: { $sum: '$items.quantity' }, revenue: { $sum: '$items.total' } } },
            { $sort: { totalSold: -1 } },
            { $limit: 5 }
        ])
    ]);

    res.json({
        today: todayStats[0] || { revenue: 0, count: 0 },
        total: totalStats[0] || { revenue: 0, count: 0 },
        topProducts,
    });
};

module.exports = { createSale, getSales, getSaleById, downloadInvoice, getDailyReport, getMonthlyReport, getStats };
