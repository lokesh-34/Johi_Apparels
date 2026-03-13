/**
 * Quote Intelligence Service
 *
 * Neural network–style intent classifier for B2B apparel quote requests.
 * Architecture: single-layer feedforward network with bootstrapped weights
 * and softmax output — no external ML libraries required.
 *
 * Output intents:
 *   corporate-uniforms — branded staff / office wear
 *   merch              — brand merchandise / promotional goods
 *   event-wear         — time-sensitive event or team apparel
 *   reseller           — wholesale / distributor orders
 */

// ────────────────────────────────────────────────────────────────
// Keyword vocabulary (lowercase, matched by token or substring)
// ────────────────────────────────────────────────────────────────
const KEYWORDS = {
  corporate: [
    'uniform', 'uniforms', 'corporate', 'staff', 'employee', 'employees',
    'office', 'organisation', 'organization', 'business', 'workforce',
    'department', 'onboarding', 'workwear', 'identity', 'polo', 'company',
    'team uniform', 'office wear', 'staff uniform',
  ],
  merch: [
    'merch', 'merchandise', 'brand', 'print', 'promo', 'promotional',
    'giveaway', 'retail', 'sell', 'collection', 'influencer', 'launch',
    'drop', 'streetwear', 'limited edition', 'logo', 'startup', 'campaign',
    'marketing', 'brand merchandise', 'custom print',
  ],
  event: [
    'event', 'festival', 'college', 'marathon', 'run', 'race',
    'tournament', 'concert', 'parade', 'club', 'annual', 'sport', 'gym',
    'school', 'volunteer', 'charity', 'ngo', 'camp', 'conference',
    'celebration', 'ceremony', 'cultural', 'fest', 'sports day',
    'fun run', 'college fest',
  ],
  reseller: [
    'wholesale', 'wholesaler', 'distributor', 'export', 'dealer',
    'reseller', 'resell', 'trader', 'bulk buy', 'stock', 'inventory',
    'warehouse', 'supplier', 'agent', 'bulk order',
  ],
};

// ────────────────────────────────────────────────────────────────
// Feature extraction → 18-dimensional normalised vector
// ────────────────────────────────────────────────────────────────
function extractFeatures(quote) {
  const totalQty     = quote.items.reduce((s, i) => s + (i.quantity || 0), 0);
  const customizations = quote.items.map(i => i.customization || 'None');
  const products       = quote.items.map(i => i.productType   || '');
  const deliveries     = quote.items.map(i => i.deliverySpeed || 'standard');
  const rawText = `${quote.message || ''} ${quote.customer?.company || ''}`.toLowerCase();
  const tokenSet = new Set(rawText.split(/\W+/).filter(Boolean));

  const countKeywords = (list) =>
    list.filter(k => k.includes(' ') ? rawText.includes(k) : tokenSet.has(k)).length;

  const hasCustom   = (t) => customizations.includes(t);
  const hasProduct  = (t) => products.includes(t);
  const hasDelivery = (...sp) => deliveries.some(d => sp.includes(d));

  return [
    totalQty < 30                          ? 1 : 0,  // F0  qty_lt_30
    totalQty >= 30 && totalQty <= 100      ? 1 : 0,  // F1  qty_30_100
    totalQty > 100                         ? 1 : 0,  // F2  qty_gt_100
    totalQty > 500                         ? 1 : 0,  // F3  qty_gt_500
    (quote.customer?.company || '').trim().length > 0 ? 1 : 0, // F4 has_company
    hasCustom('Embroidery')                ? 1 : 0,  // F5  has_embroidery
    hasCustom('Screen Print')              ? 1 : 0,  // F6  has_screen_print
    hasCustom('Digital Print')             ? 1 : 0,  // F7  has_digital_print
    hasCustom('None')                      ? 1 : 0,  // F8  has_no_custom
    hasDelivery('express', 'rush')         ? 1 : 0,  // F9  has_rush_express
    hasProduct('Polo')                     ? 1 : 0,  // F10 has_polo
    (hasProduct('Hoodie') || hasProduct('Jacket')) ? 1 : 0, // F11 has_hoodie_jacket
    hasProduct('T-Shirt')                  ? 1 : 0,  // F12 has_tshirt
    Math.min(countKeywords(KEYWORDS.corporate) / 2, 1), // F13 corporate_kw_score
    Math.min(countKeywords(KEYWORDS.merch)     / 2, 1), // F14 merch_kw_score
    Math.min(countKeywords(KEYWORDS.event)     / 2, 1), // F15 event_kw_score
    Math.min(countKeywords(KEYWORDS.reseller)  / 2, 1), // F16 reseller_kw_score
    new Set(products).size > 1             ? 1 : 0,  // F17 multi_product_types
  ];
}

// ────────────────────────────────────────────────────────────────
// Weight matrix  [4 classes × 18 features]
// Bootstrapped weights reflecting B2B apparel domain heuristics.
//
//         F0     F1     F2     F3     F4     F5     F6     F7
//         F8     F9     F10    F11    F12    F13    F14    F15
//         F16    F17
// ────────────────────────────────────────────────────────────────
const WEIGHT_MATRIX = [
  /* corporate */ [
     0.00,  0.30,  0.70,  0.10,  0.90,  0.90, -0.20, -0.10,
    -0.50, -0.20,  0.90, -0.10,  0.20,  1.40, -0.50, -0.30,
    -0.70,  0.20,
  ],
  /* merch */ [
     0.20,  0.70,  0.40,  0.00, -0.10,  0.00,  0.90,  0.90,
    -0.60,  0.20,  0.10,  0.60,  0.80, -0.30,  1.40, -0.20,
    -0.50,  0.40,
  ],
  /* event */ [
     0.30,  0.60,  0.20,  0.00, -0.20,  0.10,  0.40,  0.50,
    -0.30,  1.00, -0.10,  0.30,  0.70, -0.30, -0.10,  1.50,
    -0.50,  0.70,
  ],
  /* reseller */ [
     0.00,  0.10,  0.50,  1.00, -0.40, -0.70, -0.10, -0.10,
     1.00, -0.30, -0.40, -0.10, -0.10, -0.60,  0.00, -0.20,
     1.50,  0.00,
  ],
];

const BIASES        = [0.10, 0.10, 0.10, 0.10];
const INTENT_LABELS = ['corporate-uniforms', 'merch', 'event-wear', 'reseller'];

// ────────────────────────────────────────────────────────────────
// Math helpers
// ────────────────────────────────────────────────────────────────
function dot(a, b) {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

function relu(x) { return Math.max(0, x); }

function softmax(logits) {
  const max  = Math.max(...logits);
  const exps = logits.map(v => Math.exp(v - max));
  const sum  = exps.reduce((s, v) => s + v, 0);
  return exps.map(v => v / sum);
}

// ────────────────────────────────────────────────────────────────
// Forward pass
// ────────────────────────────────────────────────────────────────
function predict(features) {
  const logits = WEIGHT_MATRIX.map((w, i) => relu(dot(w, features) + BIASES[i]));
  const probs  = softmax(logits);
  const topIdx = probs.indexOf(Math.max(...probs));
  return {
    intent:        INTENT_LABELS[topIdx],
    intentIndex:   topIdx,
    probabilitiesRaw: probs,
    confidence:    Math.round(probs[topIdx] * 100),
    probabilities: Object.fromEntries(
      INTENT_LABELS.map((l, i) => [l, Math.round(probs[i] * 100)])
    ),
  };
}

function applyPredictionGuardrails(prediction, quote, features) {
  const totalQty = quote.items.reduce((s, i) => s + (i.quantity || 0), 0);
  const resellerKeywordScore = features[16] || 0;
  const corporateKeywordScore = features[13] || 0;
  const merchKeywordScore = features[14] || 0;
  const eventKeywordScore = features[15] || 0;

  // Guardrail: avoid classifying small, low-signal orders as reseller.
  if (prediction.intent === 'reseller' && totalQty < 100 && resellerKeywordScore < 0.5) {
    const isLowSignalSmallOrder =
      totalQty < 30 &&
      corporateKeywordScore < 0.2 &&
      merchKeywordScore < 0.2 &&
      eventKeywordScore < 0.2;

    if (isLowSignalSmallOrder) {
      return {
        intent: 'merch',
        confidence: Math.max(35, prediction.confidence),
        probabilities: prediction.probabilities,
        overrideReason: 'reseller-guardrail-low-signal-default-merch'
      };
    }

    const nonReseller = prediction.probabilitiesRaw
      .map((value, index) => ({ value, index }))
      .filter((entry) => INTENT_LABELS[entry.index] !== 'reseller')
      .sort((a, b) => b.value - a.value);

    const fallback = nonReseller[0];
    const fallbackIntent = INTENT_LABELS[fallback.index];

    return {
      intent: fallbackIntent,
      confidence: Math.round(fallback.value * 100),
      probabilities: prediction.probabilities,
      overrideReason: 'reseller-guardrail-small-order'
    };
  }

  return {
    intent: prediction.intent,
    confidence: prediction.confidence,
    probabilities: prediction.probabilities,
    overrideReason: null
  };
}

// ────────────────────────────────────────────────────────────────
// Signal extraction (human-readable evidence list)
// ────────────────────────────────────────────────────────────────
function extractSignals(quote, features) {
  const signals  = [];
  const totalQty = quote.items.reduce((s, i) => s + (i.quantity || 0), 0);

  if (features[4])       signals.push(`Company provided: "${quote.customer.company}"`);
  if (features[3])       signals.push(`Very large volume (${totalQty} units) — wholesale scale`);
  else if (features[2])  signals.push(`Large bulk order (${totalQty} units)`);
  else if (features[1])  signals.push(`Medium batch order (${totalQty} units)`);
  else                   signals.push(`Small batch / sample (${totalQty} units)`);

  if (features[5])  signals.push('Embroidery customisation — premium professional finish');
  if (features[6])  signals.push('Screen print customisation');
  if (features[7])  signals.push('Digital print customisation');
  if (features[8])  signals.push('No branding customisation required');
  if (features[9])  signals.push('Expedited delivery requested');
  if (features[10]) signals.push('Polo shirts included — formal / professional context');
  if (features[17]) signals.push('Multiple product types in one order');

  const rawText  = `${quote.message || ''} ${quote.customer?.company || ''}`.toLowerCase();
  const toks     = rawText.split(/\W+/);
  const matched  = (list, cap = 2) =>
    list.filter(k => k.includes(' ') ? rawText.includes(k) : toks.includes(k)).slice(0, cap);

  const corpKw     = matched(KEYWORDS.corporate);
  if (corpKw.length)     signals.push(`Corporate keywords: "${corpKw.join('", "')}"`);
  const merchKw    = matched(KEYWORDS.merch);
  if (merchKw.length)    signals.push(`Merch keywords: "${merchKw.join('", "')}"`);
  const eventKw    = matched(KEYWORDS.event);
  if (eventKw.length)    signals.push(`Event keywords: "${eventKw.join('", "')}"`);
  const resellerKw = matched(KEYWORDS.reseller);
  if (resellerKw.length) signals.push(`Reseller keywords: "${resellerKw.join('", "')}"`);

  return signals;
}

// ────────────────────────────────────────────────────────────────
// Summary generator
// ────────────────────────────────────────────────────────────────
function generateSummary(quote, intent, signals) {
  const totalQty   = quote.items.reduce((s, i) => s + (i.quantity || 0), 0);
  const name       = quote.customer.name    || 'Customer';
  const company    = quote.customer.company ? ` from ${quote.customer.company}` : '';
  const products   = [...new Set(quote.items.map(i => i.productType))].join(', ');
  const customs    = [...new Set(quote.items.map(i => i.customization))]
                       .filter(c => c !== 'None').join(', ');
  const customText = customs ? ` with ${customs}` : '';
  const hasCustomization = Boolean(customs);
  const delivSpeed = quote.items.some(i => i.deliverySpeed === 'rush')
    ? 'rush delivery'
    : quote.items.some(i => i.deliverySpeed === 'express')
    ? 'express delivery'
    : 'standard delivery';

  const hint = signals[1] ? signals[1] + '.' : '';

  const templates = {
    'corporate-uniforms':
      `${name}${company} is ordering ${totalQty}× ${products}${customText} — likely for corporate uniforms or branded staff wear. ${hint} Recommended: confirm logo placement and size breakdown before production.`,
    'merch':
      `${name}${company} wants ${totalQty}× ${products}${customText} for brand merchandise or promotional use. ${hint} Recommended: ${hasCustomization ? 'confirm logo artwork, colour options, and print placement.' : 'confirm size breakdown and whether branding will be added before production.'}`,
    'event-wear':
      `${name}${company} needs ${totalQty}× ${products}${customText} on ${delivSpeed} — looks like a time-sensitive event order. ${hint} Recommended: clarify event date and lock delivery window immediately.`,
    'reseller':
      `${name}${company} is placing a wholesale request for ${totalQty}× ${products}${customText}. ${hint} Recommended: offer volume pricing tiers and discuss an ongoing supply agreement.`,
  };

  return (
    templates[intent] ||
    `${name}${company} is requesting ${totalQty}× ${products}${customText}. Review the full quote for details.`
  );
}

// ────────────────────────────────────────────────────────────────
// Public API
// ────────────────────────────────────────────────────────────────
function analyzeQuote(quote) {
  const features                            = extractFeatures(quote);
  const prediction = predict(features);
  const guarded = applyPredictionGuardrails(prediction, quote, features);
  const intent = guarded.intent;
  const confidence = guarded.confidence;
  const probabilities = guarded.probabilities;
  const signals                             = extractSignals(quote, features);
  const summary                             = generateSummary(quote, intent, signals);

  return {
    intent,
    confidence,
    summary,
    signals,
    probabilities,
    analyzedAt: new Date(),
    overrideReason: guarded.overrideReason,
  };
}

module.exports = { analyzeQuote };
