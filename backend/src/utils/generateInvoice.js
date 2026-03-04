const PDFDocument = require('pdfkit');

const generateInvoicePDF = (sale, stream) => {
    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(stream);

    // Header
    doc.fontSize(24).fillColor('#0F766E').text('StoreOS', { align: 'left' });
    doc.fontSize(10).fillColor('#64748B').text('Departmental Store Management', { align: 'left' });
    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#E2E8F0').stroke();
    doc.moveDown(0.5);

    // Invoice info
    doc.fontSize(18).fillColor('#0F172A').text('TAX INVOICE', { align: 'right' });
    doc.fontSize(10).fillColor('#64748B');
    doc.text(`Invoice No: ${sale.invoiceNumber}`, { align: 'right' });
    doc.text(`Date: ${new Date(sale.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, { align: 'right' });
    doc.text(`Payment: ${sale.paymentMethod.toUpperCase()}`, { align: 'right' });
    doc.moveDown();

    // Customer info
    if (sale.customer) {
        doc.fontSize(11).fillColor('#0F172A').text('Bill To:');
        doc.fontSize(10).fillColor('#475569');
        doc.text(sale.customer.name);
        doc.text(sale.customer.phone || '');
        doc.text(sale.customer.email || '');
        doc.text(sale.customer.address || '');
    }
    doc.moveDown();

    // Table header
    const tableTop = doc.y;
    doc.rect(50, tableTop, 500, 20).fill('#0F766E');
    doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica-Bold');
    doc.text('#', 55, tableTop + 6, { width: 20 });
    doc.text('Product', 80, tableTop + 6, { width: 180 });
    doc.text('Qty', 265, tableTop + 6, { width: 40, align: 'right' });
    doc.text('Price', 315, tableTop + 6, { width: 60, align: 'right' });
    doc.text('GST%', 385, tableTop + 6, { width: 40, align: 'right' });
    doc.text('Total', 440, tableTop + 6, { width: 105, align: 'right' });

    // Table rows
    doc.font('Helvetica').fontSize(9);
    let rowY = tableTop + 22;
    sale.items.forEach((item, i) => {
        const rowColor = i % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
        doc.rect(50, rowY, 500, 18).fill(rowColor);
        doc.fillColor('#0F172A');
        doc.text(i + 1, 55, rowY + 5, { width: 20 });
        doc.text(item.productName || 'Product', 80, rowY + 5, { width: 180 });
        doc.text(item.quantity, 265, rowY + 5, { width: 40, align: 'right' });
        doc.text(`₹${item.price.toFixed(2)}`, 315, rowY + 5, { width: 60, align: 'right' });
        doc.text(`${item.gst}%`, 385, rowY + 5, { width: 40, align: 'right' });
        doc.text(`₹${item.total.toFixed(2)}`, 440, rowY + 5, { width: 105, align: 'right' });
        rowY += 18;
    });

    // Totals section
    doc.moveTo(50, rowY + 5).lineTo(550, rowY + 5).strokeColor('#E2E8F0').stroke();
    rowY += 15;

    const labelX = 370;
    const valueX = 440;

    doc.fillColor('#475569').fontSize(10);
    doc.text('Subtotal:', labelX, rowY);
    doc.text(`₹${sale.subtotal.toFixed(2)}`, valueX, rowY, { width: 105, align: 'right' });
    rowY += 16;

    if (sale.discount > 0) {
        doc.text('Discount:', labelX, rowY);
        doc.fillColor('#DC2626').text(`-₹${sale.discount.toFixed(2)}`, valueX, rowY, { width: 105, align: 'right' });
        doc.fillColor('#475569');
        rowY += 16;
    }

    doc.text('GST Total:', labelX, rowY);
    doc.text(`₹${sale.gstTotal.toFixed(2)}`, valueX, rowY, { width: 105, align: 'right' });
    rowY += 16;

    doc.rect(360, rowY, 190, 24).fill('#0F766E');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(11);
    doc.text('GRAND TOTAL:', labelX, rowY + 7);
    doc.text(`₹${sale.grandTotal.toFixed(2)}`, valueX, rowY + 7, { width: 105, align: 'right' });

    // Footer
    doc.moveDown(4);
    doc.font('Helvetica').fontSize(9).fillColor('#94A3B8').text('Thank you for shopping with us!', { align: 'center' });
    doc.text('Processed by StoreOS — Smart Retail Operating System', { align: 'center' });

    doc.end();
};

module.exports = { generateInvoicePDF };
