const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

// GET /api/products
const getProducts = async (req, res) => {
    const { category, search, lowStock } = req.query;
    let filter = { isActive: true };
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const products = await Product.find(filter)
        .populate('category', 'name')
        .populate('supplier', 'supplierName')
        .sort('-createdAt');

    if (lowStock === 'true') {
        return res.json(products.filter(p => p.stockQuantity <= p.lowStockThreshold));
    }
    res.json(products);
};

// GET /api/products/low-stock
const getLowStockProducts = async (req, res) => {
    const products = await Product.find({ isActive: true })
        .populate('category', 'name')
        .populate('supplier', 'supplierName');
    const lowStock = products.filter(p => p.stockQuantity <= p.lowStockThreshold);
    res.json(lowStock);
};

// GET /api/products/expiring
const getExpiringProducts = async (req, res) => {
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const products = await Product.find({
        isActive: true,
        expiryDate: { $lte: thirtyDaysFromNow, $gte: new Date() }
    }).populate('category', 'name');
    res.json(products);
};

// GET /api/products/:id
const getProductById = async (req, res) => {
    const product = await Product.findById(req.params.id)
        .populate('category', 'name')
        .populate('supplier', 'supplierName');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
};

// POST /api/products
const createProduct = async (req, res) => {
    const product = await Product.create(req.body);
    await product.populate('category', 'name');
    await product.populate('supplier', 'supplierName');
    res.status(201).json(product);
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        .populate('category', 'name')
        .populate('supplier', 'supplierName');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
};

// POST /api/products/:id/restock
const restockProduct = async (req, res) => {
    const { quantity, note } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.stockQuantity += Number(quantity);
    await product.save();

    await StockLog.create({
        product: product._id,
        type: 'restock',
        quantity: Number(quantity),
        performedBy: req.user._id,
        note,
    });

    res.json(product);
};

module.exports = { getProducts, getLowStockProducts, getExpiringProducts, getProductById, createProduct, updateProduct, deleteProduct, restockProduct };
