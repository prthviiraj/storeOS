const ExcelJS = require('exceljs');
const Sale = require('../models/Sale');
const Product = require('../models/Product');

// GET /api/reports/export/sales
const exportSalesReport = async (req, res) => {
    const { startDate, endDate } = req.query;
    let filter = {};
    if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate + 'T23:59:59');
    }

    const sales = await Sale.find(filter)
        .populate('customer', 'name phone')
        .populate('processedBy', 'name')
        .sort('-createdAt');

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Sales Report');

    sheet.columns = [
        { header: 'Invoice No', key: 'invoice', width: 15 },
        { header: 'Date', key: 'date', width: 20 },
        { header: 'Customer', key: 'customer', width: 20 },
        { header: 'Items', key: 'items', width: 10 },
        { header: 'Subtotal (₹)', key: 'subtotal', width: 15 },
        { header: 'Discount (₹)', key: 'discount', width: 15 },
        { header: 'GST (₹)', key: 'gst', width: 12 },
        { header: 'Grand Total (₹)', key: 'total', width: 18 },
        { header: 'Payment', key: 'payment', width: 12 },
        { header: 'Processed By', key: 'staff', width: 18 },
    ];

    // Style header row
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };

    sales.forEach(sale => {
        sheet.addRow({
            invoice: sale.invoiceNumber,
            date: new Date(sale.createdAt).toLocaleString('en-IN'),
            customer: sale.customer?.name || 'Walk-in Customer',
            items: sale.items.length,
            subtotal: sale.subtotal.toFixed(2),
            discount: sale.discount.toFixed(2),
            gst: sale.gstTotal.toFixed(2),
            total: sale.grandTotal.toFixed(2),
            payment: sale.paymentMethod.toUpperCase(),
            staff: sale.processedBy?.name || 'N/A',
        });
    });

    // Sum row
    const lastRow = sheet.lastRow.number + 1;
    sheet.getCell(`A${lastRow}`).value = 'TOTAL';
    sheet.getCell(`A${lastRow}`).font = { bold: true };
    sheet.getCell(`H${lastRow}`).value = sales.reduce((sum, s) => sum + s.grandTotal, 0).toFixed(2);
    sheet.getCell(`H${lastRow}`).font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=sales-report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
};

// GET /api/reports/export/inventory
const exportInventoryReport = async (req, res) => {
    const products = await Product.find({ isActive: true })
        .populate('category', 'name')
        .populate('supplier', 'supplierName');

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Inventory Report');

    sheet.columns = [
        { header: 'Product Name', key: 'name', width: 25 },
        { header: 'Category', key: 'category', width: 15 },
        { header: 'Supplier', key: 'supplier', width: 20 },
        { header: 'Barcode', key: 'barcode', width: 15 },
        { header: 'Buying Price (₹)', key: 'buying', width: 18 },
        { header: 'Selling Price (₹)', key: 'selling', width: 18 },
        { header: 'GST (%)', key: 'gst', width: 12 },
        { header: 'Stock Qty', key: 'stock', width: 12 },
        { header: 'Min Stock', key: 'minStock', width: 12 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Expiry Date', key: 'expiry', width: 15 },
    ];

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };

    products.forEach(p => {
        const row = sheet.addRow({
            name: p.name,
            category: p.category?.name || '',
            supplier: p.supplier?.supplierName || '',
            barcode: p.barcode || '',
            buying: p.buyingPrice,
            selling: p.sellingPrice,
            gst: p.gst,
            stock: p.stockQuantity,
            minStock: p.lowStockThreshold,
            status: p.stockQuantity <= p.lowStockThreshold ? 'LOW STOCK' : 'OK',
            expiry: p.expiryDate ? new Date(p.expiryDate).toLocaleDateString('en-IN') : '',
        });

        if (p.stockQuantity <= p.lowStockThreshold) {
            row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4E4' } };
            row.getCell('status').font = { color: { argb: 'FFDC2626' }, bold: true };
        }
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=inventory-report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
};

module.exports = { exportSalesReport, exportInventoryReport };
