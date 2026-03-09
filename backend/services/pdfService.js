const PDFDocument = require('pdfkit');

// Pricing config for labels
const deliveryLabels = {
  'standard': 'Standard (7-10 days)',
  'express': 'Express (3-5 days)',
  'rush': 'Rush (1-2 days)'
};

const generateQuotePDF = (quote) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const primaryDark = '#0f172a';
      const goldAccent = '#c9a96e';

      // Header
      doc.rect(0, 0, 595, 80).fill(primaryDark);
      doc.rect(0, 80, 595, 4).fill(goldAccent);

      // Company name
      doc.font('Helvetica-Bold')
         .fontSize(24)
         .fillColor(goldAccent)
         .text('JOHI APPARELS', 50, 25);

      doc.font('Helvetica')
         .fontSize(10)
         .fillColor('#b4b4b4')
         .text('Premium Custom Apparel', 50, 52)
         .text('support@johiapparels.com | www.johiapparels.com', 50, 65);

      // Quote label
      doc.font('Helvetica-Bold')
         .fontSize(14)
         .fillColor(goldAccent)
         .text('QUOTATION', 480, 35, { align: 'right' });

      // Quote meta info
      doc.roundedRect(40, 100, 515, 50, 5).fill('#f1f5f9');

      doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748b');
      doc.text('QUOTE NUMBER', 60, 112);
      doc.text('ISSUE DATE', 220, 112);
      doc.text('VALID UNTIL', 380, 112);

      doc.font('Helvetica-Bold').fontSize(11).fillColor(primaryDark);
      doc.text(quote.quoteNumber, 60, 128);
      doc.text(new Date(quote.createdAt).toLocaleDateString('en-IN', { 
        day: '2-digit', month: 'short', year: 'numeric' 
      }), 220, 128);
      doc.text(new Date(quote.validUntil).toLocaleDateString('en-IN', { 
        day: '2-digit', month: 'short', year: 'numeric' 
      }), 380, 128);

      // Bill To section
      doc.font('Helvetica-Bold').fontSize(12).fillColor(primaryDark);
      doc.text('BILL TO', 50, 175);
      doc.moveTo(50, 190).lineTo(130, 190).strokeColor(goldAccent).lineWidth(1).stroke();

      doc.font('Helvetica').fontSize(10).fillColor('#475569');
      doc.text(quote.customer.name || '[Customer Name]', 50, 200);
      doc.text(quote.customer.company || '', 50, 215);
      doc.text(quote.customer.address || '', 50, 230);
      doc.text(quote.customer.phone || '', 50, 245);
      doc.text(quote.customer.email, 50, 260);

      // Items table header
      let y = 290;
      doc.rect(40, y, 515, 25).fill(primaryDark);
      
      doc.font('Helvetica-Bold').fontSize(9).fillColor(goldAccent);
      doc.text('#', 50, y + 8);
      doc.text('ITEM DESCRIPTION', 75, y + 8);
      doc.text('UNIT PRICE', 320, y + 8);
      doc.text('QTY', 410, y + 8);
      doc.text('AMOUNT', 470, y + 8);

      y += 25;

      // Items
      quote.items.forEach((item, idx) => {
        const rowHeight = 40;
        if (idx % 2 === 0) {
          doc.rect(40, y, 515, rowHeight).fill('#f8fafc');
        }

        doc.font('Helvetica').fontSize(10).fillColor(primaryDark);
        doc.text(String(idx + 1), 50, y + 10);
        
        doc.font('Helvetica-Bold').text(item.productType, 75, y + 8);
        doc.font('Helvetica').fontSize(8).fillColor('#64748b');
        doc.text(`${item.fabric} | ${item.customization} | ${deliveryLabels[item.deliverySpeed]}`, 75, y + 22);

        doc.font('Helvetica').fontSize(10).fillColor(primaryDark);
        doc.text(`₹${item.unitPrice.toFixed(2)}`, 320, y + 15);
        doc.text(String(item.quantity), 410, y + 15);
        doc.font('Helvetica-Bold').text(`₹${item.totalPrice.toFixed(2)}`, 470, y + 15);

        y += rowHeight;
      });

      // Totals section
      y += 20;
      
      // Terms (left side)
      doc.font('Helvetica-Bold').fontSize(10).fillColor(primaryDark);
      doc.text('TERMS & CONDITIONS', 50, y);
      doc.moveTo(50, y + 15).lineTo(155, y + 15).strokeColor(goldAccent).lineWidth(0.5).stroke();

      doc.font('Helvetica').fontSize(8).fillColor('#64748b');
      doc.text('• Quote valid for 30 days from issue date', 50, y + 25);
      doc.text('• 50% advance payment required to confirm order', 50, y + 38);
      doc.text('• Balance payment due before delivery', 50, y + 51);
      doc.text('• Prices inclusive of manufacturing & basic packaging', 50, y + 64);

      // Totals (right side)
      doc.roundedRect(350, y - 5, 205, 85, 5).fill('#f8fafc');

      doc.font('Helvetica').fontSize(10).fillColor('#64748b');
      doc.text('Subtotal:', 365, y + 10);
      doc.text('GST (18%):', 365, y + 28);

      doc.font('Helvetica-Bold').fillColor(primaryDark);
      doc.text(`₹${quote.subtotal.toFixed(2)}`, 530, y + 10, { align: 'right', width: 70 });
      doc.text(`₹${quote.gst.toFixed(2)}`, 530, y + 28, { align: 'right', width: 70 });

      // Grand total box
      doc.roundedRect(345, y + 45, 210, 30, 5).fill(primaryDark);
      doc.font('Helvetica-Bold').fontSize(12).fillColor(goldAccent);
      doc.text('TOTAL:', 360, y + 55);
      doc.text(`₹${quote.grandTotal.toFixed(2)}`, 530, y + 55, { align: 'right', width: 70 });

      // Footer
      const footerY = 760;
      doc.rect(0, footerY, 595, 40).fill(primaryDark);
      
      doc.font('Helvetica-Bold').fontSize(10).fillColor(goldAccent);
      doc.text('Thank you for choosing Johi Apparels!', 0, footerY + 10, { align: 'center', width: 595 });
      
      doc.font('Helvetica').fontSize(8).fillColor('#b4b4b4');
      doc.text('Questions? Contact us at support@johiapparels.com', 0, footerY + 25, { align: 'center', width: 595 });

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateQuotePDF };
