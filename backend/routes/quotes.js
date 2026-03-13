const express = require('express');
const router = express.Router();
const Quote = require('../models/Quote');
const { sendQuoteEmail, sendAdminNotification } = require('../services/emailService');
const { generateQuotePDF } = require('../services/pdfService');
const { analyzeQuote }    = require('../services/quoteIntelligenceService');

// Pricing configuration (matching frontend)
const pricing = {
  products: {
    'T-Shirt': 150,
    'Hoodie': 450,
    'Jacket': 550,
    'Polo': 250,
    'Cap': 120,
  },
  fabrics: {
    'Cotton': 0,
    'Polyester': 20,
    'Blend': 40,
    'Linen': 80,
  },
  customizations: {
    'None': 0,
    'Embroidery': 100,
    'Screen Print': 50,
    'Digital Print': 75,
  },
  deliverySpeeds: {
    'standard': { label: 'Standard (7-10 days)', multiplier: 1 },
    'express': { label: 'Express (3-5 days)', multiplier: 1.25 },
    'rush': { label: 'Rush (1-2 days)', multiplier: 1.5 },
  },
  bulkDiscounts: {
    tier1: { minQty: 50, discount: 10 },
    tier2: { minQty: 100, discount: 15 },
  }
};

// Calculate price for an item
const calculateItemPrice = (item) => {
  const basePrice = pricing.products[item.productType] || 0;
  const fabricPrice = pricing.fabrics[item.fabric] || 0;
  const customPrice = pricing.customizations[item.customization] || 0;
  const deliveryMultiplier = pricing.deliverySpeeds[item.deliverySpeed]?.multiplier || 1;

  const unitPrice = (basePrice + fabricPrice + customPrice) * deliveryMultiplier;
  let total = unitPrice * item.quantity;

  let discount = 0;
  if (item.quantity >= pricing.bulkDiscounts.tier2.minQty) {
    discount = pricing.bulkDiscounts.tier2.discount;
  } else if (item.quantity >= pricing.bulkDiscounts.tier1.minQty) {
    discount = pricing.bulkDiscounts.tier1.discount;
  }

  if (discount > 0) {
    total *= (1 - discount / 100);
  }

  return { unitPrice, totalPrice: total, discount };
};

// POST - Create new quote request (from website)
router.post('/', async (req, res) => {
  try {
    const { customer, items, message } = req.body;

    // Calculate prices for all items
    const processedItems = items.map(item => {
      const { unitPrice, totalPrice, discount } = calculateItemPrice(item);
      return { ...item, unitPrice, totalPrice };
    });

    // Calculate totals
    const subtotal = processedItems.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Determine overall discount (based on total quantity)
    const totalQty = processedItems.reduce((sum, item) => sum + item.quantity, 0);
    let discountPercent = 0;
    if (totalQty >= pricing.bulkDiscounts.tier2.minQty) {
      discountPercent = pricing.bulkDiscounts.tier2.discount;
    } else if (totalQty >= pricing.bulkDiscounts.tier1.minQty) {
      discountPercent = pricing.bulkDiscounts.tier1.discount;
    }

    const gst = subtotal * 0.18;
    const grandTotal = subtotal + gst;

    // Create quote
    const quote = new Quote({
      customer,
      items: processedItems,
      subtotal,
      discountPercent,
      discountAmount: subtotal * (discountPercent / 100),
      gst,
      grandTotal,
      message
    });

    await quote.save();

    // AI intent classification
    try {
      quote.intelligence = analyzeQuote(quote);
      await quote.save();
      console.log(`🧠 Quote ${quote.quoteNumber} classified as: ${quote.intelligence.intent} (${quote.intelligence.confidence}% confidence)`);
    } catch (intelligenceError) {
      console.error('Intelligence analysis failed:', intelligenceError);
    }

    // Auto-send quote to customer
    try {
      const pdfBuffer = await generateQuotePDF(quote);
      await sendQuoteEmail(quote, pdfBuffer);
      
      // Update quote status to sent
      quote.status = 'sent';
      quote.sentAt = new Date();
      await quote.save();
      
      console.log(`✅ Quote ${quote.quoteNumber} auto-sent to ${quote.customer.email}`);
    } catch (emailError) {
      console.error('Failed to auto-send quote to customer:', emailError);
      // Quote is still saved, just not sent automatically
    }

    // Send email notification to admin
    try {
      await sendAdminNotification(quote);
    } catch (emailError) {
      console.error('Failed to send admin notification:', emailError);
      // Don't fail the request if email fails
    }

    // Emit event for real-time updates (will be used by admin page)
    if (req.app.get('io')) {
      req.app.get('io').emit('newQuote', quote);
    }

    res.status(201).json({
      success: true,
      message: 'Quote request submitted successfully',
      quoteNumber: quote.quoteNumber,
      quoteId: quote._id
    });

  } catch (error) {
    console.error('Error creating quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit quote request',
      error: error.message
    });
  }
});

// GET - Get all quotes (for admin page)
router.get('/', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = status ? { status } : {};
    
    const quotes = await Quote.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Quote.countDocuments(query);

    res.json({
      success: true,
      quotes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching quotes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quotes',
      error: error.message
    });
  }
});

// GET - Get single quote
router.get('/:id', async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id);
    
    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found'
      });
    }

    res.json({ success: true, quote });

  } catch (error) {
    console.error('Error fetching quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quote',
      error: error.message
    });
  }
});

// POST - Generate and send quote PDF to customer
router.post('/:id/send', async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id);
    
    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found'
      });
    }

    // Generate PDF
    const pdfBuffer = await generateQuotePDF(quote);

    // Send email with PDF attachment
    await sendQuoteEmail(quote, pdfBuffer);

    // Update quote status
    quote.status = 'sent';
    quote.sentAt = new Date();
    await quote.save();

    // Emit update
    if (req.app.get('io')) {
      req.app.get('io').emit('quoteUpdated', quote);
    }

    res.json({
      success: true,
      message: 'Quote sent successfully to ' + quote.customer.email,
      quote
    });

  } catch (error) {
    console.error('Error sending quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send quote',
      error: error.message
    });
  }
});

// PATCH - Update quote status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const quote = await Quote.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found'
      });
    }

    // Emit update
    if (req.app.get('io')) {
      req.app.get('io').emit('quoteUpdated', quote);
    }

    res.json({ success: true, quote });

  } catch (error) {
    console.error('Error updating quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update quote',
      error: error.message
    });
  }
});

// POST - Re-run AI intent classification for an existing quote
router.post('/:id/analyze', async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id);
    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found' });
    }
    quote.intelligence = analyzeQuote(quote);
    await quote.save();
    if (req.app.get('io')) {
      req.app.get('io').emit('quoteUpdated', quote);
    }
    res.json({ success: true, intelligence: quote.intelligence });
  } catch (error) {
    console.error('Error analyzing quote:', error);
    res.status(500).json({ success: false, message: 'Failed to analyze quote', error: error.message });
  }
});

// DELETE - Delete quote
router.delete('/:id', async (req, res) => {
  try {
    const quote = await Quote.findByIdAndDelete(req.params.id);
    
    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found'
      });
    }

    res.json({
      success: true,
      message: 'Quote deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete quote',
      error: error.message
    });
  }
});

module.exports = router;
