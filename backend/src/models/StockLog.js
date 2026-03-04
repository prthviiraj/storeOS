const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    type: { type: String, enum: ['restock', 'sale', 'adjustment'], required: true },
    quantity: { type: Number, required: true },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('StockLog', stockLogSchema);
