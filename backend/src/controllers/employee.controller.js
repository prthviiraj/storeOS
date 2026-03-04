const Employee = require('../models/Employee');

const getEmployees = async (req, res) => {
    const employees = await Employee.find().sort('-createdAt');
    res.json(employees);
};

const getEmployeeById = async (req, res) => {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
};

const createEmployee = async (req, res) => {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
};

const updateEmployee = async (req, res) => {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
};

const deleteEmployee = async (req, res) => {
    const employee = await Employee.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deactivated' });
};

module.exports = { getEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee };
