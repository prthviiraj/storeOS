const Supplier = require('../models/Supplier');

const getSuppliers = async (req, res) => {
    const suppliers = await Supplier.find().sort('-createdAt');
    res.json(suppliers);
};

const getSupplierById = async (req, res) => {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
    res.json(supplier);
};

const createSupplier = async (req, res) => {
    const supplier = await Supplier.create(req.body);
    res.status(201).json(supplier);
};

const updateSupplier = async (req, res) => {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
    res.json(supplier);
};

const deleteSupplier = async (req, res) => {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Supplier deleted' });
};

module.exports = { getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier };
