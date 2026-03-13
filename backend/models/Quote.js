const mongoose = require('mongoose');

const quoteItemSchema = new mongoose.Schema({
  productType: {
    type: String,
    required: true,
    enum: ['T-Shirt', 'Hoodie', 'Jacket', 'Polo', 'Cap']
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  fabric: {
    type: String,
    required: true,
    enum: ['Cotton', 'Polyester', 'Blend', 'Linen']
  },
  customization: {
    type: String,
    required: true,
    enum: ['None', 'Embroidery', 'Screen Print', 'Digital Print']
  },
  deliverySpeed: {
    type: String,
    required: true,
    enum: ['standard', 'express', 'rush']
  },
  unitPrice: Number,
  totalPrice: Number
});

const quoteSchema = new mongoose.Schema({
  // Customer Details
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    company: String,
    address: String
  },
  
  // Quote Items
  items: [quoteItemSchema],
  
  // Pricing
  subtotal: Number,
  discountPercent: Number,
  discountAmount: Number,
  gst: Number,
  grandTotal: Number,
  
  // Additional Info
  message: String,
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'sent', 'accepted', 'rejected', 'expired'],
    default: 'pending'
  },
  
  // Quote Number
  quoteNumber: {
    type: String,
    unique: true
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  validUntil: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  },
  sentAt: Date,

  // AI Intent Classification
  intelligence: {
    intent:        { type: String, enum: ['corporate-uniforms', 'merch', 'event-wear', 'reseller'] },
    confidence:    Number,
    summary:       String,
    signals:       [String],
    probabilities: mongoose.Schema.Types.Mixed,
    analyzedAt:    Date,
  },
});

// Auto-generate quote number before saving
quoteSchema.pre('save', async function(next) {
  if (!this.quoteNumber) {
    const count = await mongoose.model('Quote').countDocuments();
    this.quoteNumber = `Q-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Quote', quoteSchema);
