const Customer = require('../models/Customer');

const getCustomers = async (req, res) => {
    const { search } = req.query;
    let filter = {};
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { phone: { $regex: search } }];
    const customers = await Customer.find(filter).sort('-createdAt');
    res.json(customers);
};

const getCustomerById = async (req, res) => {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
};

const createCustomer = async (req, res) => {
    const customer = await Customer.create(req.body);
    res.status(201).json(customer);
};

const updateCustomer = async (req, res) => {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
};

const deleteCustomer = async (req, res) => {
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Customer deleted' });
};

module.exports = { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer };
