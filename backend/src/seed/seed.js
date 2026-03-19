require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Employee = require('../models/Employee');
const Sale = require('../models/Sale');
const StockLog = require('../models/StockLog');

const connectDB = require('../config/db');

const seed = async () => {
    await connectDB();
    console.log('🌱 Seeding database...');

    // Clear existing data
    await Promise.all([
        User.deleteMany(), Category.deleteMany(), Supplier.deleteMany(),
        Product.deleteMany(), Customer.deleteMany(), Employee.deleteMany(),
        Sale.deleteMany(), StockLog.deleteMany()
    ]);

    // Users
    const admin = await User.create({ name: 'Admin User', email: 'admin@storeos.com', password: 'admin123', role: 'admin', phone: '9999999999' });
    const staff = await User.create({ name: 'Ravi Verma', email: 'staff@storeos.com', password: 'staff123', role: 'cashier', phone: '8888888888' });

    // Categories
    const cats = await Category.insertMany([
        { name: 'Grocery', description: 'Daily grocery items' },
        { name: 'Beverages', description: 'Drinks and beverages' },
        { name: 'Snacks', description: 'Chips, biscuits and snacks' },
        { name: 'Personal Care', description: 'Soaps, shampoos and toiletries' },
        { name: 'Dairy', description: 'Milk, cheese, butter and eggs' },
    ]);
    const [grocery, beverages, snacks, personalCare, dairy] = cats;

    // Suppliers
    const suppliers = await Supplier.insertMany([
        { supplierName: 'Hindustan Unilever Ltd', contactPerson: 'Amit Shah', phone: '9100001111', email: 'hul@supplier.com', address: 'Mumbai, MH', gstNumber: '27AAACH1702H1Z3' },
        { supplierName: 'ITC Limited', contactPerson: 'Priya Nair', phone: '9100002222', email: 'itc@supplier.com', address: 'Kolkata, WB', gstNumber: '19AAACI7001B1Z5' },
        { supplierName: 'Nestlé India', contactPerson: 'Suresh Kumar', phone: '9100003333', email: 'nestle@supplier.com', address: 'Gurgaon, HR', gstNumber: '06AAACN1104A1Z6' },
    ]);
    const [hul, itc, nestle] = suppliers;

    // Employees
    await Employee.insertMany([
        { firstName: 'Ravi', lastName: 'Verma', phone: '8888888888', email: 'ravi@storeos.com', address: 'Delhi', salary: 22000, role: 'Cashier', department: 'Billing', joiningDate: new Date('2023-06-01') },
        { firstName: 'Sunita', lastName: 'Sharma', phone: '8777777771', email: 'sunita@storeos.com', address: 'Noida', salary: 18000, role: 'Store Assistant', department: 'Inventory', joiningDate: new Date('2023-09-15') },
        { firstName: 'Manoj', lastName: 'Gupta', phone: '8666666662', email: 'manoj@storeos.com', address: 'Gurugram', salary: 25000, role: 'Supervisor', department: 'Management', joiningDate: new Date('2022-11-01') },
        { firstName: 'Anita', lastName: 'Rao', phone: '8555555553', email: 'anita@storeos.com', address: 'Faridabad', salary: 16000, role: 'Packer', department: 'Logistics', joiningDate: new Date('2024-01-10') },
    ]);

    // Customers
    const customers = await Customer.insertMany([
        { name: 'Ramesh Gupta', phone: '9876543210', email: 'ramesh@gmail.com', address: 'Dwarka, Delhi', loyaltyPoints: 250, totalPurchases: 25000 },
        { name: 'Priya Singh', phone: '9876543211', email: 'priya@gmail.com', address: 'Rohini, Delhi', loyaltyPoints: 180, totalPurchases: 18000 },
        { name: 'Suresh Reddy', phone: '9876543212', email: 'suresh@gmail.com', address: 'Noida, UP', loyaltyPoints: 320, totalPurchases: 32000 },
        { name: 'Kavitha Nair', phone: '9876543213', email: 'kavitha@gmail.com', address: 'Gurgaon, HR', loyaltyPoints: 90, totalPurchases: 9000 },
        { name: 'Amit Patel', phone: '9876543214', email: 'amit@gmail.com', address: 'Vasundhara, GZB', loyaltyPoints: 410, totalPurchases: 41000 },
    ]);

    // Products
    const expiryFar = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    const expirySoon = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000);
    const expiryExpired = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);

    const products = await Product.insertMany([
        { name: 'Surf Excel Matic 1kg', barcode: 'PRD001', category: grocery._id, supplier: hul._id, buyingPrice: 145, sellingPrice: 178, gst: 18, stockQuantity: 85, lowStockThreshold: 15, expiryDate: expiryFar, batchNumber: 'B2024A' },
        { name: 'Ariel Complete 500g', barcode: 'PRD002', category: grocery._id, supplier: hul._id, buyingPrice: 95, sellingPrice: 120, gst: 18, stockQuantity: 7, lowStockThreshold: 10, expiryDate: expiryFar, batchNumber: 'B2024B' },
        { name: 'Dove Shampoo 650ml', barcode: 'PRD003', category: personalCare._id, supplier: hul._id, buyingPrice: 195, sellingPrice: 249, gst: 18, stockQuantity: 42, lowStockThreshold: 10, expiryDate: expiryFar, batchNumber: 'B2024C' },
        { name: 'Lux Soap Bar (3+1)', barcode: 'PRD004', category: personalCare._id, supplier: hul._id, buyingPrice: 65, sellingPrice: 85, gst: 12, stockQuantity: 5, lowStockThreshold: 12, expiryDate: expiryFar, batchNumber: 'B2024D' },
        { name: 'Sunfeast Dark Fantasy 300g', barcode: 'PRD005', category: snacks._id, supplier: itc._id, buyingPrice: 70, sellingPrice: 95, gst: 12, stockQuantity: 60, lowStockThreshold: 15, expiryDate: expirySoon, batchNumber: 'B2024E' },
        { name: 'Bingo Mad Angles 160g', barcode: 'PRD006', category: snacks._id, supplier: itc._id, buyingPrice: 32, sellingPrice: 45, gst: 12, stockQuantity: 120, lowStockThreshold: 20, expiryDate: expiryFar, batchNumber: 'B2024F' },
        { name: 'Classmate Notebooks (5 pack)', barcode: 'PRD007', category: grocery._id, supplier: itc._id, buyingPrice: 85, sellingPrice: 110, gst: 0, stockQuantity: 8, lowStockThreshold: 10, batchNumber: 'B2024G' },
        { name: 'Nestlé KitKat 4F 40g', barcode: 'PRD008', category: snacks._id, supplier: nestle._id, buyingPrice: 28, sellingPrice: 40, gst: 18, stockQuantity: 200, lowStockThreshold: 30, expiryDate: expirySoon, batchNumber: 'B2024H' },
        { name: 'Nescafé Classic 200g', barcode: 'PRD009', category: beverages._id, supplier: nestle._id, buyingPrice: 280, sellingPrice: 349, gst: 18, stockQuantity: 35, lowStockThreshold: 8, expiryDate: expiryFar, batchNumber: 'B2024I' },
        { name: 'Milo Activ-Go 500g', barcode: 'PRD010', category: beverages._id, supplier: nestle._id, buyingPrice: 195, sellingPrice: 249, gst: 18, stockQuantity: 3, lowStockThreshold: 10, expiryDate: expiryFar, batchNumber: 'B2024J' },
        { name: 'Amul Butter 500g', barcode: 'PRD011', category: dairy._id, supplier: hul._id, buyingPrice: 215, sellingPrice: 255, gst: 12, stockQuantity: 25, lowStockThreshold: 10, expiryDate: expirySoon, batchNumber: 'B2024K' },
        { name: 'Mother Dairy Milk 1L', barcode: 'PRD012', category: dairy._id, supplier: hul._id, buyingPrice: 58, sellingPrice: 68, gst: 0, stockQuantity: 50, lowStockThreshold: 15, expiryDate: expirySoon, batchNumber: 'B2024L' },
        { name: 'Tropicana Orange 1L', barcode: 'PRD013', category: beverages._id, supplier: itc._id, buyingPrice: 88, sellingPrice: 115, gst: 12, stockQuantity: 40, lowStockThreshold: 10, expiryDate: expiryFar, batchNumber: 'B2024M' },
        { name: 'Colgate MaxFresh 200g', barcode: 'PRD014', category: personalCare._id, supplier: nestle._id, buyingPrice: 90, sellingPrice: 115, gst: 18, stockQuantity: 9, lowStockThreshold: 12, expiryDate: expiryFar, batchNumber: 'B2024N' },
        { name: 'Maggi 2-Min Noodles 12pk', barcode: 'PRD015', category: grocery._id, supplier: nestle._id, buyingPrice: 155, sellingPrice: 195, gst: 12, stockQuantity: 70, lowStockThreshold: 20, expiryDate: expiryFar, batchNumber: 'B2024O' },
    ]);

    // Create 12 sales across the last 30 days
    const salesData = [
        { customer: customers[0], items: [{ product: products[0], quantity: 2 }, { product: products[5], quantity: 3 }], paymentMethod: 'cash', daysAgo: 1 },
        { customer: customers[1], items: [{ product: products[8], quantity: 1 }, { product: products[7], quantity: 5 }], paymentMethod: 'upi', daysAgo: 1 },
        { customer: customers[2], items: [{ product: products[2], quantity: 1 }, { product: products[14], quantity: 2 }], paymentMethod: 'card', daysAgo: 2 },
        { customer: customers[3], items: [{ product: products[11], quantity: 3 }, { product: products[10], quantity: 1 }], paymentMethod: 'cash', daysAgo: 3 },
        { customer: customers[4], items: [{ product: products[4], quantity: 4 }, { product: products[6], quantity: 2 }], paymentMethod: 'upi', daysAgo: 5 },
        { customer: customers[0], items: [{ product: products[9], quantity: 2 }, { product: products[13], quantity: 1 }], paymentMethod: 'cash', daysAgo: 7 },
        { customer: customers[1], items: [{ product: products[1], quantity: 1 }, { product: products[3], quantity: 2 }], paymentMethod: 'card', daysAgo: 10 },
        { customer: customers[2], items: [{ product: products[12], quantity: 3 }, { product: products[5], quantity: 6 }], paymentMethod: 'upi', daysAgo: 12 },
        { customer: customers[3], items: [{ product: products[0], quantity: 3 }], paymentMethod: 'cash', daysAgo: 15 },
        { customer: customers[4], items: [{ product: products[8], quantity: 2 }, { product: products[7], quantity: 4 }], paymentMethod: 'card', daysAgo: 18 },
        { customer: customers[0], items: [{ product: products[14], quantity: 5 }, { product: products[2], quantity: 1 }], paymentMethod: 'upi', daysAgo: 22 },
        { customer: customers[1], items: [{ product: products[11], quantity: 4 }, { product: products[10], quantity: 2 }], paymentMethod: 'cash', daysAgo: 28 },
    ];

    for (let i = 0; i < salesData.length; i++) {
        const { customer, items, paymentMethod, daysAgo } = salesData[i];
        let subtotal = 0, gstTotal = 0;
        const processedItems = [];

        for (const item of items) {
            const p = item.product;
            const gstAmt = (p.sellingPrice * p.gst) / 100;
            const total = (p.sellingPrice + gstAmt) * item.quantity;
            subtotal += p.sellingPrice * item.quantity;
            gstTotal += gstAmt * item.quantity;
            processedItems.push({ product: p._id, productName: p.name, quantity: item.quantity, price: p.sellingPrice, gst: p.gst, total });
        }

        const sale = new Sale({
            customer: customer._id,
            items: processedItems,
            subtotal,
            discount: 0,
            gstTotal,
            grandTotal: subtotal + gstTotal,
            paymentMethod,
            processedBy: admin._id,
        });

        const saleDate = new Date();
        saleDate.setDate(saleDate.getDate() - daysAgo);
        sale.createdAt = saleDate;
        sale.updatedAt = saleDate;
        await sale.save();
    }

    console.log('✅ Seed complete!');
    console.log('👤 Admin: admin@storeos.com / admin123');
    console.log('👤 Staff: staff@storeos.com / staff123');
    mongoose.connection.close();
};

seed().catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
});
