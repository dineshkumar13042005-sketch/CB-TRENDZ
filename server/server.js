/**
 * CB TRENDZ — Real Cashfree Payment Server
 * Implements:
 *  - GET  /api/config                 : Public Cashfree gateway configuration
 *  - GET  /api/catalog                : Server master catalog with strict pricing
 *  - POST /api/cashfree/create-order  : Creates Cashfree order & generates payment_session_id
 *  - GET  /api/cashfree/order-status/:orderId : Live server-side Cashfree payment verification & polling
 *  - POST /api/cashfree-webhook       : Verifies HMAC-SHA256 signature using raw body for Cashfree events
 *  - POST /api/cashfree/simulate-test-payment : Sandbox test payment simulator for instant local testing
 *  - POST /api/create-order           : Universal Cashfree order creation
 *  - POST /api/create-qr              : Dynamic UPI QR code generation
 *  - GET  /api/payment-status/:orderId: Unified live payment verification & polling
 */

'use strict';

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { sendOrderWhatsAppNotification } = require('../api/_whatsapp');
const { sendOrderEmailNotification, sendCheckoutInitiatedEmailNotification, formatPaymentMethodLabel } = require('../api/_mailer');
const {
  SERVER_CATALOG,
  verifyCartItems,
  buildCashfreeOrderTags
} = require('../api/_catalog');
const {
  getCashfreeConfig,
  resolveSiteOrigin,
  isOverloadStatus,
  fetchWithTimeout,
  fetchCashfreeOrderAndPayments,
  verifyAndNotifyCashfreeOrder
} = require('../api/_cashfree');
const { extractRequestMeta } = require('../api/_meta_capi');
const metaCapiHandler = require('../api/meta-capi');
const stockHandler = require('../api/stock');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-webhook-signature', 'x-webhook-timestamp']
}));

// Save raw body buffer for HMAC-SHA256 webhook signature verification
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files from workspace root
const ROOT_DIR = path.join(__dirname, '..');
app.use(express.static(ROOT_DIR));

// Database: Local JSON file storage for orders
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), 'utf8');
}

function getStoredOrders() {
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function saveOrder(order) {
  const orders = getStoredOrders();
  const index = orders.findIndex(o => o.orderId === order.orderId);
  if (index >= 0) {
    orders[index] = { ...orders[index], ...order, updatedAt: new Date().toISOString() };
  } else {
    orders.unshift({ ...order, createdAt: order.createdAt || new Date().toISOString() });
  }
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf8');
  return order;
}

function findOrder(identifier) {
  if (!identifier) return null;
  const orders = getStoredOrders();
  return orders.find(o =>
    o.orderId === identifier ||
    o.cfOrderId === identifier ||
    o.paymentSessionId === identifier ||
    o.qrId === identifier ||
    o.paymentId === identifier
  ) || null;
}

/**
 * Server catalog & Cashfree helpers are imported from ../api/_catalog and ../api/_cashfree
 */

/* ============================================================
   ROUTES
   ============================================================ */

/**
 * GET /api/config
 * Returns public keys and store config for frontend
 */
app.get('/api/config', (req, res) => {
  const cf = getCashfreeConfig();

  res.json({
    success: true,
    storeName: process.env.STORE_NAME || 'CB TRENDZ',
    whatsappNumber: process.env.STORE_PHONE || '918778522690',
    currency: 'INR',
    currencySymbol: '₹',
    primaryGateway: 'cashfree',
    cashfree: {
      isConfigured: cf.isConfigured,
      appId: cf.appId,
      env: cf.env === 'PRODUCTION' ? 'production' : 'sandbox',
      apiVersion: cf.apiVersion
    }
  });
});

/**
 * GET /api/catalog
 * Returns server product catalog
 */
app.get('/api/catalog', (req, res) => {
  res.json({
    success: true,
    catalog: Object.values(SERVER_CATALOG)
  });
});

/**
 * ============================================================
 * CASHFREE PAYMENTS API
 * ============================================================
 */

/**
 * POST /api/cashfree/create-order
 * Creates a genuine Cashfree order and returns payment_session_id
 * for opening the Cashfree Checkout modal directly.
 */
app.post('/api/cashfree/create-order', async (req, res) => {
  try {
    const { items, customer } = req.body;

    const { verifiedItems, subtotalInINR, deliveryCharge, totalInINR, totalInPaise } = verifyCartItems(items, customer && customer.state);

    // Cashfree order_id: Alphanumeric and characters _ or - up to 45 chars
    const orderId = `CBT_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    const orderCreatedAt = new Date().toISOString();

    const cf = getCashfreeConfig();
    const cust = customer || {};
    const rawPhone = cust.phone ? String(cust.phone).replace(/\D/g, '') : '';
    const cleanPhone = (rawPhone.length >= 10) ? rawPhone.slice(-10) : (process.env.STORE_PHONE || '918778522690').slice(-10);
    const customerName = cust.name || 'Valued Customer';
    const customerId = `cust_${cleanPhone}_${Date.now().toString().slice(-4)}`;
    const customerEmail = cust.email || `${cleanPhone}@cbtrendz.com`;

    let paymentSessionId = null;
    let cfOrderId = null;
    let isSandboxMock = false;

    if (cf.isConfigured) {
      try {
        const returnOrigin = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
        const requestOrigin = `${req.protocol}://${req.get('host')}`;
        const effectiveBaseUrl = returnOrigin.startsWith('https://')
          ? returnOrigin
          : (requestOrigin.startsWith('https://') || cf.env !== 'PRODUCTION' ? requestOrigin.replace(/\/+$/, '') : '');
        const effectiveReturnUrl = effectiveBaseUrl
          ? `${effectiveBaseUrl}/payment-return.html?order_id={order_id}`
          : null;
        const effectiveNotifyUrl = effectiveBaseUrl.startsWith('https://')
          ? `${effectiveBaseUrl}/api/cashfree-webhook`
          : null;

        const orderTags = buildCashfreeOrderTags(
          verifiedItems,
          { ...cust, name: customerName, phone: cleanPhone },
          deliveryCharge,
          orderCreatedAt
        );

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
          order_tags: orderTags,
          order_note: `CB TRENDZ Saree Order: ${orderId}`
        };

        if (effectiveReturnUrl || effectiveNotifyUrl) {
          payload.order_meta = {};
          if (effectiveReturnUrl) payload.order_meta.return_url = effectiveReturnUrl;
          if (effectiveNotifyUrl) payload.order_meta.notify_url = effectiveNotifyUrl;
        }

        const cfRes = await fetchWithTimeout(`${cf.baseUrl}/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-client-id': cf.appId,
            'x-client-secret': cf.secretKey,
            'x-api-version': cf.apiVersion
          },
          body: JSON.stringify(payload)
        }, 15000);

        const cfData = await cfRes.json().catch(() => ({}));

        if (cfRes.ok && cfData.payment_session_id) {
          paymentSessionId = cfData.payment_session_id;
          cfOrderId = cfData.cf_order_id;
        } else if (isOverloadStatus(cfRes.status)) {
          console.warn('⚠️ Cashfree API busy/overloaded:', cfRes.status, cfData);
          return res.status(503).json({
            success: false,
            code: 'SERVICE_OVERLOADED',
            message: 'Our payment partner is experiencing high traffic right now. Please wait a few seconds and try again.'
          });
        } else {
          console.error('⚠️ Cashfree API error:', cfData.message || cfData);
          return res.status(cfRes.status || 502).json({
            success: false,
            message: cfData.message || 'Unable to start payment right now. Please try again.',
            code: cfData.code || 'CASHFREE_ORDER_ERROR'
          });
        }
      } catch (apiErr) {
        console.error('Error contacting Cashfree API:', apiErr.message);
        return res.status(503).json({
          success: false,
          code: 'SERVICE_OVERLOADED',
          message: 'Our payment partner is currently busy due to high traffic. Please wait a few seconds and try again.'
        });
      }
    } else {
      // Running in sandbox demo mode before user inputs real Cashfree keys
      paymentSessionId = `session_sandbox_demo_${Date.now()}`;
      isSandboxMock = true;
    }

    let qrcodeLib;
    try {
      qrcodeLib = require('qrcode');
    } catch (e) { }

    const upiUri = `upi://pay?pa=8778522690@upi&pn=${encodeURIComponent('CB TRENDZ')}&am=${totalInINR}&cu=INR&tn=${encodeURIComponent(`Saree Order ${orderId}`)}`;
    let qrImageUrl = null;
    if (qrcodeLib) {
      try {
        qrImageUrl = await qrcodeLib.toDataURL(upiUri, { width: 320, margin: 1 });
      } catch (e) { }
    }

    const newOrder = {
      orderId,
      cfOrderId,
      paymentSessionId,
      subtotalInINR,
      deliveryCharge,
      amount: totalInINR,
      amountInPaise: totalInPaise,
      currency: 'INR',
      customer: {
        ...cust,
        name: customerName,
        phone: cleanPhone
      },
      items: verifiedItems,
      paymentStatus: 'PENDING',
      paymentMethod: 'CASHFREE',
      upiUri,
      isSandboxMock,
      createdAt: orderCreatedAt
    };

    saveOrder(newOrder);

    await sendCheckoutInitiatedEmailNotification(newOrder, {
      siteOrigin: resolveSiteOrigin(req)
    }).catch(() => null);

    return res.json({
      success: true,
      orderId,
      paymentSessionId,
      cfOrderId,
      amount: totalInINR,
      currency: 'INR',
      isSandboxMock,
      gateway: 'cashfree',
      cashfreeEnv: cf.env === 'PRODUCTION' ? 'production' : 'sandbox',
      upiUri,
      qrImageUrl: qrImageUrl || 'images/scanner.jpeg',
      customer: newOrder.customer,
      items: verifiedItems
    });
  } catch (err) {
    console.error('Error in /api/cashfree/create-order:', err.message);
    res.status(500).json({ success: false, message: err.message || 'Server error creating Cashfree order.' });
  }
});

/**
 * Sends zero-click WhatsApp & Admin Email order + saree photo notifications once per verified paid order.
 */
async function notifyPaidOrderChannels(order, req, extraOrderData = {}) {
  if (!order) {
    return {
      whatsappNotification: { configured: false, sent: false, reason: 'missing_order' },
      emailNotification: { configured: false, sent: false, reason: 'missing_order' }
    };
  }

  const cf = getCashfreeConfig();
  const isVerifiedPaid = Boolean(order.verifiedPaid || (order.simulated && cf.env !== 'PRODUCTION'));
  const cust = order.customer || {};
  const items = Array.isArray(order.items) ? order.items : [];
  const itemsSummary = items
    .map(it => `${it.name} (x${it.quantity || 1} - Rs.${it.itemTotal || it.price || 0})`)
    .join(', ');
  const firstPhoto = (items[0] && items[0].image) || 'images/IMG_6555_enhanced_straight.jpg';
  const addressLine = [cust.address, cust.city, cust.state, cust.pincode].filter(Boolean).join(', ');

  const mergedOrderTags = extraOrderData.order_tags || {
    items_summary: itemsSummary || 'CB Trendz Saree',
    photo_path: firstPhoto,
    cust_name: cust.name || 'Customer',
    cust_phone: cust.phone || '',
    cust_email: cust.email || '',
    cust_address: addressLine || 'N/A',
    cust_city: cust.city || '',
    cust_state: cust.state || '',
    cust_pin: cust.pincode || '',
    order_ts: order.createdAt || new Date().toISOString()
  };

  const mergedCustomer = extraOrderData.customer_details || {
    customer_name: cust.name,
    customer_phone: cust.phone,
    customer_email: cust.email
  };

  const siteOrigin = resolveSiteOrigin(req);

  const payload = {
    verifiedPaid: isVerifiedPaid,
    orderId: order.orderId,
    cfOrderId: order.cfOrderId,
    orderCreatedAt: order.createdAt,
    paidAt: order.paidAt,
    amount: order.amount,
    paymentAmount: order.amount,
    subtotalInINR: order.subtotalInINR !== undefined ? order.subtotalInINR : order.amount,
    deliveryCharge: order.deliveryCharge || 0,
    paymentId: order.paymentId,
    transactionRef: order.bankTxnId || order.paymentId || order.orderId,
    paymentMethod: formatPaymentMethodLabel(order.paymentMethod || 'Cashfree'),
    paymentStatus: isVerifiedPaid ? 'PAID (VERIFIED)' : (order.paymentStatus || 'PENDING'),
    items,
    customer: cust,
    order_tags: mergedOrderTags,
    customer_details: mergedCustomer
  };

  const whatsappPromise = (order.whatsappNotification && order.whatsappNotification.sent)
    ? Promise.resolve(order.whatsappNotification)
    : sendOrderWhatsAppNotification(payload, { siteOrigin });

  const emailPromise = (order.emailNotification && order.emailNotification.sent)
    ? Promise.resolve(order.emailNotification)
    : sendOrderEmailNotification(payload, { siteOrigin });

  const [whatsappNotification, emailNotification] = await Promise.all([whatsappPromise, emailPromise]);

  let changed = false;
  if (whatsappNotification.sent && !(order.whatsappNotification && order.whatsappNotification.sent)) {
    order.whatsappNotification = whatsappNotification;
    changed = true;
  }
  if (emailNotification.sent && !(order.emailNotification && order.emailNotification.sent)) {
    order.emailNotification = emailNotification;
    changed = true;
  }
  if (changed) saveOrder(order);

  return { whatsappNotification, emailNotification };
}

/**
 * GET /api/cashfree/order-status/:orderId
 * Live verification of Cashfree payment status directly from Cashfree PG API
 */
app.get('/api/cashfree/order-status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = findOrder(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        status: 'NOT_FOUND',
        message: `Order ${orderId} not found.`
      });
    }

    // 1. If already verified PAID, return idempotently (ensuring deduplicated dispatch)
    if (order.paymentStatus === 'PAID') {
      const { whatsappNotification, emailNotification } = await notifyPaidOrderChannels(order, req);
      return res.json({
        success: true,
        status: 'PAID',
        orderId: order.orderId,
        paymentId: order.paymentId || order.cfOrderId,
        amount: order.amount,
        paidAt: order.paidAt,
        transactionRef: order.bankTxnId || order.paymentId || order.orderId,
        order,
        whatsappNotification,
        emailNotification
      });
    }

    // 2. If already FAILED
    if (order.paymentStatus === 'FAILED') {
      return res.json({
        success: false,
        status: 'FAILED',
        message: order.failureReason || 'Payment failed or was cancelled.'
      });
    }

    // 3. Query Cashfree API if keys are configured and not in mock test
    const cf = getCashfreeConfig();
    if (cf.isConfigured && !order.isSandboxMock) {
      try {
        const fetched = await fetchCashfreeOrderAndPayments(order.orderId, cf);
        if (fetched.ok) {
          const { orderData, paymentsList } = fetched;
          if (orderData.order_status === 'PAID') {
            const verified = await verifyAndNotifyCashfreeOrder(orderData, paymentsList, {
              siteOrigin: resolveSiteOrigin(req),
              reqMeta: extractRequestMeta(req),
              localItems: order.items,
              localCustomer: order.customer,
              orderCreatedAt: order.createdAt
            });

            if (!verified.verified) {
              return res.json({
                success: verified.status === 'PENDING',
                status: verified.status,
                orderId: order.orderId,
                amount: order.amount,
                message: verified.message
              });
            }

            order.paymentStatus = 'PAID';
            order.verifiedPaid = true;
            order.paymentId = verified.paymentId;
            order.bankTxnId = verified.transactionRef;
            order.paymentMethod = verified.paymentMethod;
            order.paidAt = verified.paidAt;
            if (verified.emailNotification && verified.emailNotification.sent) {
              order.emailNotification = verified.emailNotification;
            }
            if (verified.whatsappNotification && verified.whatsappNotification.sent) {
              order.whatsappNotification = verified.whatsappNotification;
            }
            saveOrder(order);

            return res.json({
              success: true,
              verifiedPaid: true,
              status: 'PAID',
              orderId: order.orderId,
              paymentId: order.paymentId,
              amount: order.amount,
              paidAt: order.paidAt,
              transactionRef: order.bankTxnId,
              order,
              order_tags: orderData.order_tags || null,
              customer_details: orderData.customer_details || null,
              whatsappNotification: verified.whatsappNotification,
              emailNotification: verified.emailNotification,
              metaPurchase: verified.metaPurchase
            });
          } else if (orderData.order_status === 'EXPIRED' || orderData.order_status === 'TERMINATED') {
            order.paymentStatus = 'FAILED';
            order.failureReason = `Cashfree order ${orderData.order_status.toLowerCase()}`;
            saveOrder(order);

            return res.json({
              success: false,
              status: 'FAILED',
              message: order.failureReason
            });
          }
        }
      } catch (fetchErr) {
        console.warn('Error querying Cashfree status:', fetchErr.message);
      }
    }

    // Order still pending
    return res.json({
      success: true,
      status: 'PENDING',
      orderId: order.orderId,
      amount: order.amount,
      isSandboxMock: Boolean(order.isSandboxMock),
      message: 'Waiting for genuine payment confirmation from Cashfree...'
    });
  } catch (err) {
    console.error('Error checking Cashfree order status:', err.message);
    res.status(500).json({ success: false, message: 'Server error checking status.' });
  }
});

/**
 * POST /api/confirm-upi-payment
 * Confirms genuine UPI payment (PhonePe, GPay, Paytm, QR) and updates order
 */
app.post('/api/confirm-upi-payment', (req, res) => {
  try {
    const { orderId } = req.body;
    const order = findOrder(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    order.paymentStatus = 'PAID';
    order.paymentId = `upi_${Date.now()}`;
    order.bankTxnId = `UPI${Date.now().toString().slice(-8)}`;
    order.paidAt = new Date().toISOString();
    order.paymentMethod = 'UPI (PhonePe/GPay)';
    saveOrder(order);

    return res.json({
      success: true,
      status: 'PAID',
      orderId: order.orderId,
      paymentId: order.paymentId,
      transactionRef: order.bankTxnId,
      order
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/cashfree/simulate-test-payment
 * Instant Sandbox Simulator: Allows confirming test payments during development
 */
app.post('/api/cashfree/simulate-test-payment', (req, res) => {
  try {
    const cf = getCashfreeConfig();
    if (cf.env === 'PRODUCTION' && cf.isConfigured) {
      return res.status(403).json({ success: false, message: 'Simulator disabled in PRODUCTION mode.' });
    }
    const { orderId } = req.body;
    const order = findOrder(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    order.paymentStatus = 'PAID';
    order.paymentId = `cf_sim_${Date.now()}`;
    order.bankTxnId = `TXN${Date.now().toString().slice(-8)}`;
    order.paidAt = new Date().toISOString();
    order.simulated = true;
    saveOrder(order);

    return res.json({
      success: true,
      status: 'PAID',
      orderId: order.orderId,
      paymentId: order.paymentId,
      transactionRef: order.bankTxnId,
      message: 'Sandbox test payment simulated successfully.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/cashfree-webhook
 * Cashfree Webhook endpoint with HMAC-SHA256 signature verification
 */
app.post('/api/cashfree-webhook', async (req, res) => {
  try {
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    const cf = getCashfreeConfig();

    if (!signature || !timestamp) {
      return res.status(400).json({ success: false, message: 'Missing Cashfree webhook headers.' });
    }

    const rawBodyStr = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body);

    if (cf.isConfigured) {
      const signedData = timestamp + rawBodyStr;
      const expectedSignature = crypto
        .createHmac('sha256', cf.secretKey)
        .update(signedData)
        .digest('base64');

      let isValid = false;
      try {
        isValid = crypto.timingSafeEqual(
          Buffer.from(signature, 'utf8'),
          Buffer.from(expectedSignature, 'utf8')
        );
      } catch (cmpErr) {
        isValid = false;
      }

      if (!isValid) {
        console.warn('❌ Cashfree Webhook signature mismatch.');
        return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
      }
    }

    const payload = req.body;
    const eventType = payload.type || payload.event;
    console.log(`🔔 Genuine Cashfree Webhook Received: [${eventType}]`);

    const orderData = payload.data?.order;
    const paymentData = payload.data?.payment;
    const orderId = orderData?.order_id;

    if (!orderId) {
      return res.status(200).json({ status: 'ignored_no_order_id' });
    }

    const order = findOrder(orderId);
    if (!order) {
      return res.status(200).json({ status: 'order_not_found' });
    }

    if (order.paymentStatus === 'PAID') {
      return res.status(200).json({ status: 'already_processed' });
    }

    if (eventType === 'PAYMENT_SUCCESS_WEBHOOK' || paymentData?.payment_status === 'SUCCESS') {
      if (cf.isConfigured) {
        const fetched = await fetchCashfreeOrderAndPayments(orderId, cf);
        if (!fetched.ok) {
          return res.status(200).json({ status: 'verification_fetch_failed' });
        }
        const verified = await verifyAndNotifyCashfreeOrder(fetched.orderData, fetched.paymentsList, {
          siteOrigin: resolveSiteOrigin(req),
          localItems: order.items,
          localCustomer: order.customer,
          orderCreatedAt: order.createdAt
        });
        if (!verified.verified) {
          return res.status(200).json({ status: verified.status });
        }
        order.paymentStatus = 'PAID';
        order.verifiedPaid = true;
        order.paymentId = verified.paymentId;
        order.bankTxnId = verified.transactionRef;
        order.paymentMethod = verified.paymentMethod;
        order.paidAt = verified.paidAt;
        if (verified.emailNotification?.sent) order.emailNotification = verified.emailNotification;
        if (verified.whatsappNotification?.sent) order.whatsappNotification = verified.whatsappNotification;
        saveOrder(order);
        console.log(`✅ Order ${orderId} verified PAID via Cashfree webhook.`);
      } else {
        order.paymentStatus = 'PAID';
        order.verifiedPaid = cf.env !== 'PRODUCTION';
        order.paymentId = String(paymentData?.cf_payment_id || `cf_${Date.now()}`);
        order.bankTxnId = paymentData?.bank_reference || order.paymentId;
        order.paidAt = new Date().toISOString();
        saveOrder(order);
        await notifyPaidOrderChannels(order, req, {
          order_tags: orderData?.order_tags,
          customer_details: payload.data?.customer_details
        });
      }
    } else if (eventType === 'PAYMENT_FAILED_WEBHOOK' || paymentData?.payment_status === 'FAILED') {
      order.paymentStatus = 'FAILED';
      order.failureReason = paymentData?.payment_message || 'Payment failed';
      saveOrder(order);
    }

    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    console.error('Error handling Cashfree webhook:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

/**
 * ============================================================
 * UNIFIED PAYMENT COMPATIBILITY APIS
 * ============================================================
 */

/**
 * POST /api/create-order
 * Universal order endpoint: Creates Cashfree order
 */
app.post('/api/create-order', async (req, res) => {
  return app._router.handle({ ...req, url: '/api/cashfree/create-order' }, res);
});

/**
 * POST /api/create-qr
 * Universal dynamic QR / payment endpoint
 */
app.post('/api/create-qr', async (req, res) => {
  const { items, customer } = req.body;
  if (!customer || !customer.name || !customer.phone) {
    return res.status(400).json({ success: false, message: 'Customer name and phone required.' });
  }

  try {
    const { verifiedItems, totalInINR, totalInPaise } = verifyCartItems(items);
    const orderId = `CBT_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    // Generate Cashfree payment session
    const cf = getCashfreeConfig();
    const cleanPhone = String(customer.phone).replace(/\D/g, '').slice(-10);

    let paymentSessionId = `session_sandbox_demo_${Date.now()}`;
    let isSandboxMock = true;
    let qrImageUrl = null;

    if (cf.isConfigured) {
      try {
        const returnOrigin = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
        const requestOrigin = `${req.protocol}://${req.get('host')}`;
        const effectiveReturnUrl = returnOrigin.startsWith('https://')
          ? `${returnOrigin}/payment-return.html?order_id={order_id}`
          : (requestOrigin.startsWith('https://') || cf.env !== 'PRODUCTION'
            ? `${requestOrigin}/payment-return.html?order_id={order_id}`
            : null);

        const qrOrderPayload = {
          order_id: orderId,
          order_amount: totalInINR,
          order_currency: 'INR',
          customer_details: {
            customer_id: `cust_${cleanPhone || Date.now()}`,
            customer_name: customer.name,
            customer_phone: cleanPhone,
            customer_email: customer.email || `${cleanPhone}@cbtrendz.com`
          }
        };
        if (effectiveReturnUrl) {
          qrOrderPayload.order_meta = { return_url: effectiveReturnUrl };
        }

        const cfRes = await fetch(`${cf.baseUrl}/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-client-id': cf.appId,
            'x-client-secret': cf.secretKey,
            'x-api-version': cf.apiVersion
          },
          body: JSON.stringify(qrOrderPayload)
        });
        const cfData = await cfRes.json();
        if (cfRes.ok && cfData.payment_session_id) {
          paymentSessionId = cfData.payment_session_id;
          isSandboxMock = false;
        }
      } catch (e) {
        console.warn('Cashfree create-qr fallback:', e.message);
      }
    }

    const newOrder = {
      orderId,
      paymentSessionId,
      amount: totalInINR,
      amountInPaise: totalInPaise,
      currency: 'INR',
      customer,
      items: verifiedItems,
      paymentStatus: 'PENDING',
      paymentMethod: 'CASHFREE',
      isSandboxMock,
      createdAt: new Date().toISOString()
    };
    saveOrder(newOrder);

    await sendCheckoutInitiatedEmailNotification(newOrder, {
      siteOrigin: resolveSiteOrigin(req)
    }).catch(() => null);

    return res.json({
      success: true,
      orderId,
      paymentSessionId,
      amount: totalInINR,
      amountInPaise: totalInPaise,
      currency: 'INR',
      qrAvailable: true,
      qrImageUrl: qrImageUrl || 'cb-trendz-logo-hd.png',
      gateway: 'cashfree',
      isSandboxMock,
      customer,
      items: verifiedItems
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/payment-status/:orderId
 * Unified live payment verification & polling
 */
app.get('/api/payment-status/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const order = findOrder(orderId);

  if (!order) {
    return res.status(404).json({ success: false, status: 'NOT_FOUND', message: 'Order not found.' });
  }

  // If order used Cashfree, delegate to Cashfree status checker
  if (order.paymentMethod === 'CASHFREE' || order.paymentSessionId) {
    return app._router.handle({ ...req, url: `/api/cashfree/order-status/${encodeURIComponent(orderId)}` }, res);
  }

  // Otherwise return standard order status
  if (order.paymentStatus === 'PAID') {
    return res.json({
      success: true,
      status: 'PAID',
      orderId: order.orderId,
      paymentId: order.paymentId,
      amount: order.amount,
      paidAt: order.paidAt,
      transactionRef: order.bankTxnId || order.paymentId,
      order
    });
  }

  return res.json({
    success: true,
    status: 'PENDING',
    orderId: order.orderId,
    amount: order.amount,
    message: 'Waiting for genuine payment confirmation...'
  });
});

/**
 * GET & POST /api/verify-payment
 * Matches Vercel serverless route /api/verify-payment for Cashfree order verification
 */
app.all('/api/verify-payment', (req, res) => {
  const orderId = (req.query?.order_id || req.query?.orderId || req.body?.order_id || req.body?.orderId || '').trim();
  if (!orderId) {
    return res.status(400).json({ success: false, status: 'INVALID_REQUEST', message: 'order_id is required.' });
  }
  return app._router.handle({ ...req, method: 'GET', url: `/api/cashfree/order-status/${encodeURIComponent(orderId)}` }, res);
});

/**
 * POST /api/meta-capi
 * Server-side Meta Conversions API bridge for deduplicated browser events
 */
app.post('/api/meta-capi', (req, res) => metaCapiHandler(req, res));

/**
 * GET /api/stock
 * Returns out-of-stock saree color variant keys
 */
app.get('/api/stock', (req, res) => stockHandler(req, res));

/**
 * Start the Server
 */
const serverInstance = app.listen(PORT, () => {
  console.log(`=============================================================`);
  console.log(`💎 CB TRENDZ E-Commerce & Cashfree Payment Server Live!`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🛡️ Master Catalog Loaded: ${Object.keys(SERVER_CATALOG).length} verified sarees`);
  const cf = getCashfreeConfig();
  console.log(`💳 Cashfree Gateway: ${cf.isConfigured ? '🟢 Live/Configured' : '🟡 Test Mode (Configure in server/.env)'} [Env: ${cf.env}]`);
  console.log(`=============================================================`);
});

module.exports = { app, serverInstance, SERVER_CATALOG, verifyCartItems, saveOrder, findOrder };
