/**
 * CB TRENDZ — Vercel Serverless Cashfree Order Creation Endpoint
 * POST /api/create-order
 */
'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const SERVER_CATALOG = {
  1: { id: 1, name: 'Kanchi cotton Saree', price: 1350, image: 'images/IMG_6513.jpg' },
  2: { id: 2, name: 'Semi silk Saree', price: 850, image: 'images/Teal and Gold Banarasi Saree Fold.png' },
  3: { id: 3, name: 'Semi silk Saree', price: 650, image: 'images/IMG_6517_enhanced_straight.jpg' },
  4: { id: 4, name: 'Daily wear Georgette Saree', price: 550, image: 'images/IMG_6523_enhanced_straight.jpg' },
  5: { id: 5, name: 'Moonga Silk Saree', price: 1150, image: 'images/IMG_6535_enhanced_straight.jpg' },
  6: { id: 6, name: 'Linen silk Saree', price: 799, image: 'images/image.png_1dbc01cd_2K.jpg' },
  7: { id: 7, name: 'Shimmer linen Saree', price: 799, image: 'images/IMG_6544_enhanced_straight.jpg' },
  8: { id: 8, name: 'Cotton Saree', price: 499, image: 'images/image.png_f03ac051_2K.jpg' },
  9: { id: 9, name: 'Cotton Saree', price: 1, image: 'images/IMG_6555_enhanced_straight.jpg' },
  10: { id: 10, name: 'Net designer saree', price: 2149, image: 'images/IMG_6519_enhanced_straight.jpg' },
  11: { id: 11, name: 'Designer chiffon saree', price: 1249, image: 'images/IMG_6559_enhanced_straight.jpg' },
  12: { id: 12, name: 'Celebrity inspired cotton saree', price: 1059, image: 'images/IMG_6570_enhanced_straight.jpg' },
  13: { id: 13, name: 'Kalyani cotton saree', price: 1050, image: 'images/IMG_6584_enhanced_straight.jpg' },
  14: { id: 14, name: 'Royal Kanjivaram Brocade Silk Saree', price: 1299, image: 'images/IMG_6488_enhanced_straight.jpg' },
  15: { id: 15, name: 'Soft silk saree', price: 3499, image: 'images/IMG_6493_enhanced_straight.jpg' },
  16: { id: 16, name: 'Soft silk saree', price: 3499, image: 'images/IMG_6498_enhanced_straight.jpg' },
  17: { id: 17, name: 'Soft silk saree', price: 3499, image: 'images/IMG_6502_enhanced_straight.jpg' },
  18: { id: 18, name: 'Semi silk saree', price: 1050, image: 'images/IMG_6507_enhanced_straight.jpg' },
  19: { id: 19, name: 'Semi modal silk saree', price: 1100, image: 'images/IMG_6483.jpg' },
  20: { id: 20, name: 'Crush chiffon saree', price: 750, image: 'images/IMG_6477.jpg' },
  21: { id: 21, name: 'Semi silk saree', price: 850, image: 'images/IMG_6475.jpg' },
  22: { id: 22, name: 'Semi banarasi saree', price: 1100, image: 'images/IMG_6467.jpg' },
  23: { id: 23, name: 'Golden soft tissue saree', price: 850, image: 'images/IMG_6471.jpg' },
  24: { id: 24, name: 'Bridal tissue pure silk saree', price: 4499, image: 'images/IMG_6485.jpg' }
};

function isPlaceholderKey(key) {
  if (!key) return true;
  const lower = String(key).toLowerCase();
  return lower.includes('your') || lower.includes('dummy') || lower.includes('placeholder');
}

function getCashfreeConfig() {
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();

  // Auto-detect environment from secret key prefix if present, otherwise use CASHFREE_ENV
  let env = (process.env.CASHFREE_ENV || 'TEST').trim().toUpperCase();
  if (secretKey.startsWith('cfsk_ma_prod_')) {
    env = 'PRODUCTION';
  } else if (secretKey.startsWith('cfsk_ma_test_')) {
    env = 'TEST';
  }

  const apiVersion = (process.env.CASHFREE_API_VERSION || '2023-08-01').trim();
  const isConfigured = Boolean(appId && secretKey && !isPlaceholderKey(appId) && !isPlaceholderKey(secretKey));
  const baseUrl = env === 'PRODUCTION'
    ? 'https://api.cashfree.com/pg'
    : 'https://sandbox.cashfree.com/pg';

  return {
    appId,
    secretKey,
    env,
    sdkMode: env === 'PRODUCTION' ? 'production' : 'sandbox',
    apiVersion,
    isConfigured,
    baseUrl
  };
}

function verifyCartItems(items) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new Error('Shopping cart is empty.');
  }

  let subtotal = 0;
  const verifiedItems = items.map(item => {
    const product = SERVER_CATALOG[item.id];
    if (!product) {
      throw new Error(`Product with ID ${item.id} does not exist in catalog.`);
    }
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    const itemTotal = product.price * qty;
    subtotal += itemTotal;
    return {
      id: product.id,
      name: item.name || product.name,
      price: product.price,
      quantity: qty,
      itemTotal,
      image: item.image || product.image
    };
  });

  return { verifiedItems, totalInINR: subtotal };
}

function resolveOrigin(req) {
  const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (host) return `${proto}://${host}`;
  return 'https://cb-trendz.vercel.app';
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { items, customer } = body;

    const { verifiedItems, totalInINR } = verifyCartItems(items);
    const orderId = `CBT_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const cf = getCashfreeConfig();
    const cust = customer || {};
    const rawPhone = cust.phone ? String(cust.phone).replace(/\D/g, '') : '';
    const cleanPhone = rawPhone.length >= 10
      ? rawPhone.slice(-10)
      : (process.env.STORE_PHONE || '918778522690').slice(-10);
    const customerName = (cust.name || 'Valued Customer').trim();
    const customerId = `cust_${cleanPhone}_${Date.now().toString().slice(-4)}`;
    const customerEmail = (cust.email || `${cleanPhone}@cbtrendz.com`).trim();
    const origin = resolveOrigin(req);

    let paymentSessionId = null;
    let cfOrderId = null;
    let isSandboxMock = false;

    if (!cf.isConfigured) {
      return res.status(503).json({
        success: false,
        message: 'Cashfree API credentials (CASHFREE_APP_ID / CASHFREE_SECRET_KEY) are not configured on the server.',
        code: 'CASHFREE_NOT_CONFIGURED'
      });
    } else {
      const returnOrigin = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
      const effectiveBaseUrl = returnOrigin.startsWith('https://')
        ? returnOrigin
        : (origin.startsWith('https://') || cf.env !== 'PRODUCTION' ? origin.replace(/\/+$/, '') : '');
      const effectiveReturnUrl = effectiveBaseUrl
        ? `${effectiveBaseUrl}/payment-return.html?order_id={order_id}`
        : null;
      const effectiveNotifyUrl = effectiveBaseUrl.startsWith('https://')
        ? `${effectiveBaseUrl}/api/cashfree-webhook`
        : null;

      const itemsSummary = verifiedItems
        .map(it => `${it.name} (x${it.quantity} - Rs.${it.itemTotal})`)
        .join(', ')
        .slice(0, 250);
      const firstPhoto = String((verifiedItems[0] && verifiedItems[0].image) || '').slice(0, 250);
      const deliveryAddr = [cust.address, cust.city, cust.pincode].filter(Boolean).join(', ').slice(0, 250);

      const payload = {
        order_id: orderId,
        order_amount: totalInINR,
        order_currency: 'INR',
        customer_details: {
          customer_id: customerId,
          customer_name: customerName,
          customer_phone: cleanPhone,
          customer_email: customerEmail
        },
        order_tags: {
          items_summary: itemsSummary || 'CB Trendz Saree',
          photo_path: firstPhoto || 'images/IMG_6555_enhanced_straight.jpg',
          cust_name: customerName.slice(0, 250),
          cust_phone: cleanPhone,
          cust_email: (cust.email || '').trim().slice(0, 250),
          cust_address: deliveryAddr || 'N/A'
        },
        order_note: `CB TRENDZ Saree Order: ${orderId}`
      };

      if (effectiveReturnUrl || effectiveNotifyUrl) {
        payload.order_meta = {};
        if (effectiveReturnUrl) payload.order_meta.return_url = effectiveReturnUrl;
        if (effectiveNotifyUrl) payload.order_meta.notify_url = effectiveNotifyUrl;
      }

      const cfRes = await fetch(`${cf.baseUrl}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-client-id': cf.appId,
          'x-client-secret': cf.secretKey,
          'x-api-version': cf.apiVersion
        },
        body: JSON.stringify(payload)
      });

      const cfData = await cfRes.json();

      if (!cfRes.ok || !cfData.payment_session_id) {
        console.error('Cashfree create-order failed:', cfData);
        return res.status(cfRes.status || 502).json({
          success: false,
          message: cfData.message || 'Cashfree rejected order creation.',
          code: cfData.code || 'CASHFREE_ORDER_ERROR'
        });
      }

      paymentSessionId = cfData.payment_session_id;
      cfOrderId = cfData.cf_order_id;
    }

    const upiUri = `upi://pay?pa=8778522690@upi&pn=${encodeURIComponent('CB TRENDZ')}&am=${totalInINR}&cu=INR&tn=${encodeURIComponent(`Saree Order ${orderId}`)}`;

    return res.status(200).json({
      success: true,
      orderId,
      cfOrderId,
      paymentSessionId,
      amount: totalInINR,
      currency: 'INR',
      gateway: 'cashfree',
      cashfreeEnv: cf.sdkMode,
      isSandboxMock,
      upiUri,
      qrImageUrl: 'images/scanner.jpeg',
      customer: {
        ...cust,
        name: customerName,
        phone: cleanPhone
      },
      items: verifiedItems
    });
  } catch (err) {
    console.error('Error in /api/create-order:', err.message);
    return res.status(400).json({
      success: false,
      message: err.message || 'Unable to create Cashfree order.'
    });
  }
};
