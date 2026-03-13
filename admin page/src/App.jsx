import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './App.css';
import { logoBase64 } from './assets/logo-base64.js';

const API_URL = 'http://localhost:5000/api';

// AI intent display maps
const INTENT_LABELS = {
  'corporate-uniforms': 'Corporate Uniforms',
  'merch':              'Brand Merch',
  'event-wear':         'Event Wear',
  'reseller':           'Reseller / Wholesale',
};
const INTENT_ICONS = {
  'corporate-uniforms': '🏢',
  'merch':              '🎨',
  'event-wear':         '🎡',
  'reseller':           '📦',
};

// Default pricing configuration
const defaultPricing = {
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
  deliverySpeeds: [
    { label: 'Standard (7-10 days)', value: 'standard', multiplier: 1 },
    { label: 'Express (3-5 days)', value: 'express', multiplier: 1.25 },
    { label: 'Rush (1-2 days)', value: 'rush', multiplier: 1.5 },
  ],
  bulkDiscounts: {
    tier1: { minQty: 50, discount: 10 },
    tier2: { minQty: 100, discount: 15 },
  }
};

const productTypes = Object.keys(defaultPricing.products);
const fabrics = Object.keys(defaultPricing.fabrics);
const customizations = Object.keys(defaultPricing.customizations);

function App() {
  // View state
  const [activeView, setActiveView] = useState('generator'); // 'generator' | 'requests'
  
  // Quote Requests state
  const [quoteRequests, setQuoteRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [sendingQuote, setSendingQuote] = useState(null);
  const [reanalyzingQuote, setReanalyzingQuote] = useState(null);
  
  const [pricing, setPricing] = useState(defaultPricing);
  const [showPricing, setShowPricing] = useState(false);
  const [items, setItems] = useState([
    {
      productType: productTypes[0],
      quantity: 10,
      fabric: fabrics[0],
      customization: customizations[0],
      deliverySpeed: defaultPricing.deliverySpeeds[0].value,
    },
  ]);
  const [billing, setBilling] = useState({
    name: '',
    company: '',
    address: '',
    phone: '',
  });

  // Fetch quote requests from backend
  const fetchQuoteRequests = async () => {
    setLoadingRequests(true);
    try {
      const response = await fetch(`${API_URL}/quotes`);
      const data = await response.json();
      if (data.success) {
        setQuoteRequests(data.quotes);
      }
    } catch (error) {
      console.error('Error fetching quotes:', error);
    }
    setLoadingRequests(false);
  };

  // Send quote to customer
  const handleSendQuote = async (quoteId) => {
    setSendingQuote(quoteId);
    try {
      const response = await fetch(`${API_URL}/quotes/${quoteId}/send`, {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        if (data.quote) {
          setQuoteRequests((prev) =>
            prev.map((quote) =>
              quote._id === quoteId ? { ...quote, ...data.quote } : quote
            )
          );
        }
        alert('Quote sent successfully!');
        await fetchQuoteRequests(); // Keep list in sync with backend
      } else {
        alert('Failed to send quote: ' + data.message);
      }
    } catch (error) {
      console.error('Error sending quote:', error);
      alert('Failed to send quote. Check console for details.');
    }
    setSendingQuote(null);
  };

  // Update quote status
  const handleUpdateStatus = async (quoteId, status) => {
    try {
      const response = await fetch(`${API_URL}/quotes/${quoteId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (data.success) {
        fetchQuoteRequests();
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Re-run AI intent classification for a quote
  const handleReanalyzeQuote = async (quoteId) => {
    setReanalyzingQuote(quoteId);
    try {
      const response = await fetch(`${API_URL}/quotes/${quoteId}/analyze`, { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        fetchQuoteRequests();
      }
    } catch (error) {
      console.error('Error re-analyzing quote:', error);
    }
    setReanalyzingQuote(null);
  };

  // Fetch quotes on mount and when view changes
  useEffect(() => {
    if (activeView === 'requests') {
      fetchQuoteRequests();
    }
  }, [activeView]);

  // Calculate quote using current pricing
  const calculateQuote = (item) => {
    const basePrice = pricing.products[item.productType] || 0;
    const fabricPrice = pricing.fabrics[item.fabric] || 0;
    const customPrice = pricing.customizations[item.customization] || 0;
    const deliveryMultiplier = pricing.deliverySpeeds.find(d => d.value === item.deliverySpeed)?.multiplier || 1;

    let unitPrice = (basePrice + fabricPrice + customPrice) * deliveryMultiplier;
    let total = unitPrice * item.quantity;

    if (item.quantity >= pricing.bulkDiscounts.tier2.minQty) {
      total *= (1 - pricing.bulkDiscounts.tier2.discount / 100);
    } else if (item.quantity >= pricing.bulkDiscounts.tier1.minQty) {
      total *= (1 - pricing.bulkDiscounts.tier1.discount / 100);
    }

    return total;
  };

  // Get unit price (without quantity and discounts)
  const getUnitPrice = (item) => {
    const basePrice = pricing.products[item.productType] || 0;
    const fabricPrice = pricing.fabrics[item.fabric] || 0;
    const customPrice = pricing.customizations[item.customization] || 0;
    const deliveryMultiplier = pricing.deliverySpeeds.find(d => d.value === item.deliverySpeed)?.multiplier || 1;
    return (basePrice + fabricPrice + customPrice) * deliveryMultiplier;
  };

  const handlePricingChange = (category, key, value) => {
    setPricing(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: Number(value)
      }
    }));
  };

  const handleDeliveryMultiplierChange = (index, value) => {
    setPricing(prev => ({
      ...prev,
      deliverySpeeds: prev.deliverySpeeds.map((d, i) =>
        i === index ? { ...d, multiplier: Number(value) } : d
      )
    }));
  };

  // FIXED: was accidentally containing autoTable code
  const handleBulkDiscountChange = (tier, field, value) => {
    setPricing(prev => ({
      ...prev,
      bulkDiscounts: {
        ...prev.bulkDiscounts,
        [tier]: {
          ...prev.bulkDiscounts[tier],
          [field]: Number(value)
        }
      }
    }));
  };

  const handleBillingChange = (e) => {
    const { name, value } = e.target;
    setBilling(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (idx, e) => {
    const { name, value } = e.target;
    setItems(prev => prev.map((item, i) =>
      i === idx ? { ...item, [name]: name === 'quantity' ? Number(value) : value } : item
    ));
  };

  const addItem = () => {
    setItems(prev => [...prev, {
      productType: productTypes[0],
      quantity: 10,
      fabric: fabrics[0],
      customization: customizations[0],
      deliverySpeed: pricing.deliverySpeeds[0].value,
    }]);
  };

  const removeItem = (idx) => {
    setItems(prev => prev.filter((_, i) => i !== idx));
  };

  const total = items.reduce((sum, item) => sum + calculateQuote(item), 0);

  const handleDownloadPDF = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const primaryDark = [15, 23, 42];
    const goldAccent = [212, 175, 55];

    // Header background
    doc.setFillColor(...primaryDark);
    doc.rect(0, 0, pageWidth, 50, 'F');

    // Gold accent bar
    doc.setFillColor(...goldAccent);
    doc.rect(0, 50, pageWidth, 2, 'F');

    // Logo
    try {
      doc.addImage(logoBase64, 'PNG', 12, 8, 28, 28);
    } catch (e) {
      // If logo fails, draw a placeholder
      doc.setFillColor(...goldAccent);
      doc.circle(26, 22, 12, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(...primaryDark);
      doc.text('J', 23, 26);
    }

    // Company name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...goldAccent);
    doc.text('JOHI APPARELS', 48, 22);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(180, 180, 180);
    doc.text('Premium Custom Apparel', 48, 29);
    doc.text('support@johiapparels.com  |  www.johiapparels.com', 48, 35);

    // QUOTATION label
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...goldAccent);
    doc.text('QUOTATION', pageWidth - 20, 22, { align: 'right' });

    // Quote meta info
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(12, 58, pageWidth - 24, 22, 3, 3, 'F');

    const col1 = 22, col2 = pageWidth / 2 - 10, col3 = pageWidth - 60;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text('QUOTE NUMBER', col1, 65);
    doc.text('ISSUE DATE', col2, 65);
    doc.text('VALID UNTIL', col3, 65);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...primaryDark);
    doc.text('Q-' + String(Date.now()).slice(-6), col1, 74);
    doc.text(new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), col2, 74);
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);
    doc.text(validUntil.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), col3, 74);

    // Bill To section
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...primaryDark);
    doc.text('BILL TO', 20, 101);
    doc.setDrawColor(...goldAccent);
    doc.setLineWidth(0.5);
    doc.line(20, 104, 80, 104);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(billing.name || '[Customer Name]', 20, 112);
    doc.text(billing.company || '[Company Name]', 20, 119);
    doc.text(billing.address || '[Address, City, State - PIN]', 20, 126);
    doc.text(billing.phone || '[Phone Number]', 20, 133);

    // Items table
    const tableY = 146;

    autoTable(doc, {
      startY: tableY,
      head: [[
        { content: '#', styles: { halign: 'center', fillColor: primaryDark, textColor: goldAccent, fontStyle: 'bold' } },
        { content: 'ITEM DESCRIPTION', styles: { halign: 'left', fillColor: primaryDark, textColor: goldAccent, fontStyle: 'bold' } },
        { content: 'UNIT PRICE', styles: { halign: 'center', fillColor: primaryDark, textColor: goldAccent, fontStyle: 'bold' } },
        { content: 'QTY', styles: { halign: 'center', fillColor: primaryDark, textColor: goldAccent, fontStyle: 'bold' } },
        { content: 'AMOUNT', styles: { halign: 'center', fillColor: primaryDark, textColor: goldAccent, fontStyle: 'bold' } },
      ]],
      body: items.map((item, idx) => {
        // Discount logic
        let discount = 0;
        if (item.quantity >= pricing.bulkDiscounts.tier2.minQty) {
          discount = pricing.bulkDiscounts.tier2.discount;
        } else if (item.quantity >= pricing.bulkDiscounts.tier1.minQty) {
          discount = pricing.bulkDiscounts.tier1.discount;
        }
        const unitPrice = getUnitPrice(item);
        const undiscounted = unitPrice * item.quantity;
        const discounted = calculateQuote(item);
        const saved = undiscounted - discounted;
        let desc = `${item.productType}\n${item.fabric} | ${item.customization} | ${pricing.deliverySpeeds.find(d => d.value === item.deliverySpeed)?.label}`;
        if (discount > 0) {
          desc += `\n${discount}% Bulk Discount: -₹${saved.toFixed(2)}`;
        }
        return [
          { content: String(idx + 1), styles: { halign: 'center' } },
          desc,
          { content: `₹${unitPrice.toFixed(2)}`, styles: { halign: 'center' } },
          { content: String(item.quantity), styles: { halign: 'center' } },
          { content: `₹${discounted.toFixed(2)}`, styles: { halign: 'center', fontStyle: 'bold' } }
        ];
      }),
      theme: 'striped',
      styles: {
        fontSize: 10,
        cellPadding: 5,
        valign: 'middle',
        lineColor: [226, 232, 240],
        lineWidth: 0.1
      },
      headStyles: {
        fillColor: primaryDark,
        textColor: goldAccent,
        fontStyle: 'bold',
        fontSize: 9
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 'auto', halign: 'left' },
        2: { cellWidth: 30, halign: 'center' },
        3: { cellWidth: 20, halign: 'center' },
        4: { cellWidth: 35, halign: 'center' },
      },
      margin: { left: 15, right: 15 },
      didParseCell: function (data) {
        // Highlight only the discount line in description (multi-line cell)
        if (data.section === 'body' && data.column.index === 1 && typeof data.cell.raw === 'string') {
          const lines = data.cell.raw.split('\n');
          if (lines.length > 1 && lines[lines.length - 1].includes('Bulk Discount')) {
            // Only highlight the discount line if the cell contains only the discount line
            if (data.cell.text && data.cell.text.length === 1 && data.cell.text[0].includes('Bulk Discount')) {
              data.cell.styles.textColor = [160, 124, 59]; // gold
              data.cell.styles.fontStyle = 'bold';
            } else {
              // Reset to default for other lines
              data.cell.styles.textColor = [27, 28, 48];
              data.cell.styles.fontStyle = 'normal';
            }
          }
        }
      },
      didDrawPage: (data) => {
        const gstRate = 18.0;
        const subtotal = items.reduce((sum, item) => sum + calculateQuote(item), 0);
        const gstAmount = subtotal * gstRate / 100;
        const totalWithGst = subtotal + gstAmount;

        let y = data.cursor.y + 15;

        const minBottomMargin = 90;
        const pageHeight = doc.internal.pageSize.getHeight();
        if (y + minBottomMargin > pageHeight) {
          doc.addPage();
          y = 30;
        }

        // Terms section - Left side
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(...primaryDark);
        doc.text('TERMS & CONDITIONS', 20, y);
        doc.setDrawColor(...goldAccent);
        doc.setLineWidth(0.5);
        doc.line(20, y + 3, 75, y + 3);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('• Quote valid for 30 days from issue date', 20, y + 12);
        doc.text('• 50% advance payment required to confirm order', 20, y + 19);
        doc.text('• Balance payment due before delivery', 20, y + 26);
        doc.text('• Prices inclusive of manufacturing & basic packaging', 20, y + 33);

        // Totals section - Right side
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(pageWidth - 115, y - 5, 100, 55, 3, 3, 'F');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text('Subtotal:', pageWidth - 110, y + 8);
        doc.text('GST (18%):', pageWidth - 110, y + 20);

        doc.setTextColor(...primaryDark);
        doc.setFont('helvetica', 'bold');
        doc.text(`₹${subtotal.toFixed(2)}`, pageWidth - 20, y + 8, { align: 'right' });
        doc.text(`₹${gstAmount.toFixed(2)}`, pageWidth - 20, y + 20, { align: 'right' });

        // Total highlight box
        doc.setFillColor(...primaryDark);
        doc.roundedRect(pageWidth - 120, y + 28, 105, 20, 3, 3, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(...goldAccent);
        doc.text('TOTAL:', pageWidth - 115, y + 41);
        doc.setFontSize(12);
        doc.text(`₹${totalWithGst.toFixed(2)}`, pageWidth - 28, y + 41, { align: 'right' });

        // Signature area
        let sigY = y + 55;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text('Customer Acceptance:', 20, sigY);
        doc.setDrawColor(180, 180, 180);
        doc.setLineDashPattern([2, 2], 0);
        doc.line(20, sigY + 15, 90, sigY + 15);
        doc.setLineDashPattern([], 0);
        doc.setFontSize(8);
        doc.text('Signature & Date', 45, sigY + 21);

        // Footer
        const footerY = doc.internal.pageSize.getHeight() - 15;
        doc.setFillColor(...primaryDark);
        doc.rect(0, footerY, pageWidth, 15, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...goldAccent);
        doc.text('Thank you for choosing Johi Apparels!', pageWidth / 2, footerY + 6, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(180, 180, 180);
        doc.text('Questions? Contact us at support@johiapparels.com', pageWidth / 2, footerY + 11, { align: 'center' });
      },
    });

    doc.save('johi-apparels-quote.pdf');
  };

  return (
    <div className="app-wrapper">
      {/* Tab Navigation */}
      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeView === 'generator' ? 'active' : ''}`}
          onClick={() => setActiveView('generator')}
        >
          📝 Quote Generator
        </button>
        <button 
          className={`admin-tab ${activeView === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveView('requests')}
        >
          📬 Quote Requests {quoteRequests.filter(q => q.status === 'pending').length > 0 && (
            <span className="badge">{quoteRequests.filter(q => q.status === 'pending').length}</span>
          )}
        </button>
      </div>

      {activeView === 'requests' ? (
        /* Quote Requests View */
        <div className="quote-requests-container">
          <div className="requests-header">
            <h2 >📬 Incoming Quote Requests</h2>
            <button className="refresh-btn" onClick={fetchQuoteRequests} disabled={loadingRequests}>
              {loadingRequests ? '⏳ Loading...' : '🔄 Refresh'}
            </button>
          </div>

          {loadingRequests && quoteRequests.length === 0 ? (
            <div className="loading-state">Loading quote requests...</div>
          ) : quoteRequests.length === 0 ? (
            <div className="empty-state">
              <span>📭</span>
              <p>No quote requests yet</p>
            </div>
          ) : (
            <div className="requests-list">
              {quoteRequests.map((quote) => (
                <div key={quote._id} className={`request-card status-${quote.status}`}>
                  <div className="request-header">
                    <div className="request-info">
                      <span className="quote-number">{quote.quoteNumber}</span>
                      <span className={`status-badge ${quote.status}`}>{quote.status}</span>
                      {quote.intelligence?.intent && (
                        <span className={`intent-badge intent-${quote.intelligence.intent}`}>
                          {INTENT_ICONS[quote.intelligence.intent]} {INTENT_LABELS[quote.intelligence.intent]}
                          <span className="intent-confidence">{quote.intelligence.confidence}%</span>
                        </span>
                      )}
                    </div>
                    <span className="request-date">
                      {new Date(quote.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>

                  <div className="request-customer">
                    <h4>{quote.customer.name}</h4>
                    <p>{quote.customer.email}</p>
                    {quote.customer.phone && <p>📞 {quote.customer.phone}</p>}
                    {quote.customer.company && <p>🏢 {quote.customer.company}</p>}
                  </div>

                  <div className="request-items">
                    <h5>Items ({quote.items.length})</h5>
                    {quote.items.map((item, idx) => (
                      <div key={idx} className="request-item">
                        <span className="item-name">{item.productType}</span>
                        <span className="item-details">{item.fabric} • {item.customization}</span>
                        <span className="item-qty">×{item.quantity}</span>
                        <span className="item-price">₹{item.totalPrice?.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {quote.message && (
                    <div className="request-message">
                      <h5>Message</h5>
                      <p>{quote.message}</p>
                    </div>
                  )}

                  {quote.intelligence && (
                    <div className="request-intelligence">
                      <div className="intelligence-header">
                        <span className="intelligence-title">🧠 AI Analysis</span>
                        <div className="intelligence-probs">
                          {Object.entries(quote.intelligence.probabilities || {}).map(([key, pct]) => (
                            <div key={key} className="prob-pill" title={`${INTENT_LABELS[key]}: ${pct}%`}>
                              <div className="prob-fill" style={{ width: `${pct}%` }} data-intent={key} />
                              <span>{INTENT_ICONS[key]} {pct}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <p className="intelligence-summary">{quote.intelligence.summary}</p>
                      {quote.intelligence.signals && quote.intelligence.signals.length > 0 && (
                        <ul className="intelligence-signals">
                          {quote.intelligence.signals.slice(0, 3).map((sig, i) => (
                            <li key={i}>{sig}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  <div className="request-totals">
                    <div className="total-row">
                      <span>Subtotal</span>
                      <span>₹{quote.subtotal?.toFixed(2)}</span>
                    </div>
                    <div className="total-row">
                      <span>GST (18%)</span>
                      <span>₹{quote.gst?.toFixed(2)}</span>
                    </div>
                    <div className="total-row grand">
                      <span>Grand Total</span>
                      <span>₹{quote.grandTotal?.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="request-actions">
                    {quote.status === 'pending' && (
                      <button 
                        className="send-quote-btn"
                        onClick={() => handleSendQuote(quote._id)}
                        disabled={sendingQuote === quote._id}
                      >
                        {sendingQuote === quote._id ? '📤 Sending...' : '📧 Send Quote to Customer'}
                      </button>
                    )}
                    {quote.status === 'sent' && (
                      <div className="sent-info">
                        ✅ Sent on {new Date(quote.sentAt).toLocaleDateString('en-IN')}
                      </div>
                    )}
                    <select 
                      value={quote.status} 
                      onChange={(e) => handleUpdateStatus(quote._id, e.target.value)}
                      className="status-select"
                    >
                      <option value="pending">Pending</option>
                      <option value="sent">Sent</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                      <option value="expired">Expired</option>
                    </select>
                    <button
                      className="reanalyze-btn"
                      onClick={() => handleReanalyzeQuote(quote._id)}
                      disabled={reanalyzingQuote === quote._id}
                      title="Re-run AI analysis"
                    >
                      {reanalyzingQuote === quote._id ? '⏳' : '🧠'} Analyze
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Quote Generator View - Existing Code */
        <>
      {/* Pricing Settings Panel */}
      <div className={`pricing-panel ${showPricing ? 'open' : ''}`}>
        <div className="pricing-panel-header">
          <h3>⚙️ Price Configuration</h3>
          <button className="close-pricing-btn" onClick={() => setShowPricing(false)}>×</button>
        </div>
        <div className="pricing-panel-content">
          <div className="pricing-section">
            <h4>Product Base Prices (₹)</h4>
            <div className="pricing-grid">
              {Object.entries(pricing.products).map(([product, price]) => (
                <div key={product} className="pricing-item">
                  <label>{product}</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => handlePricingChange('products', product, e.target.value)}
                    min="0"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pricing-section">
            <h4>Fabric Add-on (₹)</h4>
            <div className="pricing-grid">
              {Object.entries(pricing.fabrics).map(([fabric, price]) => (
                <div key={fabric} className="pricing-item">
                  <label>{fabric}</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => handlePricingChange('fabrics', fabric, e.target.value)}
                    min="0"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pricing-section">
            <h4>Customization Charges (₹)</h4>
            <div className="pricing-grid">
              {Object.entries(pricing.customizations).map(([custom, price]) => (
                <div key={custom} className="pricing-item">
                  <label>{custom}</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => handlePricingChange('customizations', custom, e.target.value)}
                    min="0"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pricing-section">
            <h4>Delivery Multipliers</h4>
            <div className="pricing-grid">
              {pricing.deliverySpeeds.map((delivery, idx) => (
                <div key={delivery.value} className="pricing-item">
                  <label>{delivery.label.split(' ')[0]}</label>
                  <input
                    type="number"
                    step="0.05"
                    value={delivery.multiplier}
                    onChange={(e) => handleDeliveryMultiplierChange(idx, e.target.value)}
                    min="1"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pricing-section">
            <h4>Bulk Discounts</h4>
            <div className="bulk-discount-grid">
              <div className="pricing-item">
                <label>Tier 1 Min Qty</label>
                <input
                  type="number"
                  value={pricing.bulkDiscounts.tier1.minQty}
                  onChange={(e) => handleBulkDiscountChange('tier1', 'minQty', e.target.value)}
                  min="1"
                />
              </div>
              <div className="pricing-item">
                <label>Tier 1 Discount %</label>
                <input
                  type="number"
                  value={pricing.bulkDiscounts.tier1.discount}
                  onChange={(e) => handleBulkDiscountChange('tier1', 'discount', e.target.value)}
                  min="0" max="100"
                />
              </div>
              <div className="pricing-item">
                <label>Tier 2 Min Qty</label>
                <input
                  type="number"
                  value={pricing.bulkDiscounts.tier2.minQty}
                  onChange={(e) => handleBulkDiscountChange('tier2', 'minQty', e.target.value)}
                  min="1"
                />
              </div>
              <div className="pricing-item">
                <label>Tier 2 Discount %</label>
                <input
                  type="number"
                  value={pricing.bulkDiscounts.tier2.discount}
                  onChange={(e) => handleBulkDiscountChange('tier2', 'discount', e.target.value)}
                  min="0" max="100"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Quote Container */}
      <div className="quote-container">
        <div className="quote-header">
          <div className="header-top">
            <div className="brand-section">
              <div className="brand-logo-icon">J</div>
              <div className="brand-text">
                <div className="brand-logo">Johi Apparels</div>
                <div className="quote-title">Premium Custom Apparel</div>
              </div>
            </div>
            <button className="settings-btn" onClick={() => setShowPricing(!showPricing)} title="Configure Pricing">
              <span>⚙️</span>
            </button>
          </div>
        </div>

        <div className="section-label">
          <span className="section-icon">📦</span>
          <span>Quote Items</span>
        </div>

        <form className="quote-form" onSubmit={e => e.preventDefault()}>
          {/* Billing Address Section */}
          <div className="billing-section">
            <h4>Billing Address</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input type="text" name="name" value={billing.name} onChange={handleBillingChange} placeholder="Customer Name" />
              </div>
              <div className="form-group">
                <label>Company</label>
                <input type="text" name="company" value={billing.company} onChange={handleBillingChange} placeholder="Company Name" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group full-width">
                <label>Address</label>
                <input type="text" name="address" value={billing.address} onChange={handleBillingChange} placeholder="Address, City, State - PIN" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input type="text" name="phone" value={billing.phone} onChange={handleBillingChange} placeholder="Phone Number" />
              </div>
            </div>
          </div>

          {/* Quote Items */}
          {items.map((item, idx) => (
            <div key={idx} className="quote-item-card">
              <div className="quote-item-header">
                <span className="item-badge">Item {idx + 1}</span>
                <span className="item-price">₹{calculateQuote(item).toFixed(2)}</span>
                {items.length > 1 && (
                  <button type="button" className="remove-item-btn" onClick={() => removeItem(idx)} title="Remove Item">×</button>
                )}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Product Type</label>
                  <select name="productType" value={item.productType} onChange={e => handleItemChange(idx, e)}>
                    {productTypes.map(type => (
                      <option key={type} value={type}>{type} - ₹{pricing.products[type]}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group quantity-group">
                  <label>Quantity</label>
                  <input type="number" name="quantity" min="1" max="10000" value={item.quantity} onChange={e => handleItemChange(idx, e)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Fabric</label>
                  <select name="fabric" value={item.fabric} onChange={e => handleItemChange(idx, e)}>
                    {fabrics.map(fab => (
                      <option key={fab} value={fab}>{fab} {pricing.fabrics[fab] > 0 ? `(+₹${pricing.fabrics[fab]})` : ''}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Customization</label>
                  <select name="customization" value={item.customization} onChange={e => handleItemChange(idx, e)}>
                    {customizations.map(opt => (
                      <option key={opt} value={opt}>{opt} {pricing.customizations[opt] > 0 ? `(+₹${pricing.customizations[opt]})` : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group full-width">
                <label>Delivery Speed</label>
                <select name="deliverySpeed" value={item.deliverySpeed} onChange={e => handleItemChange(idx, e)}>
                  {pricing.deliverySpeeds.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label} {opt.multiplier > 1 ? `(×${opt.multiplier})` : ''}</option>
                  ))}
                </select>
              </div>
              {item.quantity >= pricing.bulkDiscounts.tier1.minQty && (
                <div className="discount-badge">
                  🎉 {item.quantity >= pricing.bulkDiscounts.tier2.minQty ? pricing.bulkDiscounts.tier2.discount : pricing.bulkDiscounts.tier1.discount}% Bulk Discount Applied!
                </div>
              )}
            </div>
          ))}

          <button type="button" className="add-item-btn" onClick={addItem}>
            <span>+</span> Add Another Item
          </button>
        </form>

        <div className="section-label">
          <span className="section-icon">📋</span>
          <span>Quote Summary</span>
        </div>

        <div className="quote-summary-card">
          <div className="quote-summary-header">
            <span className="quote-summary-title">Order Total</span>
            <span className="quote-summary-date">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>
          <div className="quote-summary-details">
            {items.map((item, idx) => {
              // Determine if discount is applied
              let discount = 0;
              if (item.quantity >= pricing.bulkDiscounts.tier2.minQty) {
                discount = pricing.bulkDiscounts.tier2.discount;
              } else if (item.quantity >= pricing.bulkDiscounts.tier1.minQty) {
                discount = pricing.bulkDiscounts.tier1.discount;
              }
              const unitPrice = getUnitPrice(item);
              const undiscounted = unitPrice * item.quantity;
              const discounted = calculateQuote(item);
              const saved = undiscounted - discounted;
              return (
                <div key={idx} className="summary-item">
                  <div className="summary-item-name">
                    <span className="summary-item-num">{idx + 1}.</span>
                    <span>{item.productType}</span>
                    <span className="summary-item-details">{item.fabric} • {item.customization}</span>
                  </div>
                  <div className="summary-item-qty">×{item.quantity}</div>
                  <div className="summary-item-price">₹{discounted.toFixed(2)}</div>
                  {discount > 0 && (
                    <div className="discount-pill" style={{
                      display: 'inline-block',
                      background: '#c9a96e22',
                      color: '#a07c3b',
                      borderRadius: '12px',
                      padding: '2px 12px',
                      fontSize: '0.95em',
                      marginTop: '4px',
                      marginLeft: '8px',
                      fontWeight: 600
                    }}>
                      {discount}% Bulk Discount: -₹{saved.toFixed(2)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="quote-summary-subtotal">
            <span>Subtotal ({items.length} item{items.length > 1 ? 's' : ''})</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <div className="quote-summary-gst">
            <span>GST (18%)</span>
            <span>₹{(total * 0.18).toFixed(2)}</span>
          </div>
          <div className="quote-summary-total">
            <span>Grand Total</span>
            <span className="quote-summary-amount">₹{(total * 1.18).toFixed(2)}</span>
          </div>
          <div className="quote-summary-note">
            * Bulk discounts: {pricing.bulkDiscounts.tier1.discount}% for {pricing.bulkDiscounts.tier1.minQty}+ items, {pricing.bulkDiscounts.tier2.discount}% for {pricing.bulkDiscounts.tier2.minQty}+ items
          </div>
          <button className="quote-download-btn" type="button" onClick={handleDownloadPDF}>
            <span>📄</span> Download Quote PDF
          </button>
        </div>
      </div>
        </>
      )}
    </div>
  );
}

export default App;