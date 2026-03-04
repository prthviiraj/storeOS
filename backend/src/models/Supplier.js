const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
    supplierName: { type: String, required: true, trim: true },
    contactPerson: { type: String },
    phone: { type: String, required: true },
    email: { type: String, lowercase: true },
    address: { type: String },
    gstNumber: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Supplier', supplierSchema);
