/**
 * CB TRENDZ — Vercel Serverless Cashfree Webhook Endpoint
 * POST /api/cashfree-webhook
 *
 * Verifies Cashfree HMAC-SHA256 webhook signature, re-verifies order & payment
 * status directly with Cashfree PG APIs, and dispatches the admin-only order email
 * exclusively to cbtrendzofficial@gmail.com (plus optional WhatsApp notification).
 */
'use strict';

const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const {
  getCashfreeConfig,
  resolveSiteOrigin,
  fetchCashfreeOrderAndPayments,
  verifyAndNotifyCashfreeOrder
} = require('./_cashfree');
const { extractRequestMeta } = require('./_meta_capi');

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    if (req.rawBody) {
      return resolve(Buffer.isBuffer(req.rawBody) ? req.rawBody.toString('utf8') : String(req.rawBody));
    }
    if (typeof req.body === 'string') {
      return resolve(req.body);
    }
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      if (chunks.length > 0) {
        return resolve(Buffer.concat(chunks).toString('utf8'));
      }
      if (req.body && typeof req.body === 'object') {
        return resolve(JSON.stringify(req.body));
      }
      return resolve('');
    });
    req.on('error', reject);
  });
}

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use POST.' });
  }

  try {
    const rawBody = await readRawBody(req);
    let payload = {};
    try {
      payload = rawBody ? JSON.parse(rawBody) : (req.body || {});
    } catch (_) {
      return res.status(400).json({ success: false, message: 'Invalid JSON payload.' });
    }

    const cf = getCashfreeConfig();
    if (!cf.isConfigured) {
      return res.status(503).json({ success: false, message: 'Cashfree API credentials not configured.' });
    }

    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    if (!signature || !timestamp) {
      return res.status(400).json({ success: false, message: 'Missing Cashfree webhook signature headers.' });
    }

    const signedData = String(timestamp) + rawBody;
    const expectedSignature = crypto
      .createHmac('sha256', cf.secretKey)
      .update(signedData)
      .digest('base64');

    let isValid = false;
    try {
      isValid = crypto.timingSafeEqual(
        Buffer.from(String(signature), 'utf8'),
        Buffer.from(expectedSignature, 'utf8')
      );
    } catch (_) {
      isValid = false;
    }

    if (!isValid) {
      console.warn('❌ [Webhook] Invalid Cashfree HMAC signature rejected.');
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const eventType = payload.type || payload.event;
    const orderData = payload.data?.order || {};
    const paymentData = payload.data?.payment || {};
    const orderId = orderData.order_id;

    if (!orderId) {
      return res.status(200).json({ status: 'ignored_no_order_id' });
    }

    const isSuccessEvent =
      eventType === 'PAYMENT_SUCCESS_WEBHOOK' ||
      paymentData.payment_status === 'SUCCESS';

    if (!isSuccessEvent) {
      return res.status(200).json({ status: 'ignored_non_success', eventType });
    }

    // Never trust webhook body alone — always re-verify directly against Cashfree PG API
    const fetched = await fetchCashfreeOrderAndPayments(orderId, cf);
    if (!fetched.ok) {
      return res.status(200).json({ status: 'verification_fetch_failed', orderId });
    }

    const verified = await verifyAndNotifyCashfreeOrder(fetched.orderData, fetched.paymentsList, {
      siteOrigin: resolveSiteOrigin(req),
      reqMeta: extractRequestMeta(req)
    });

    return res.status(200).json({
      status: verified.verified ? 'ok' : verified.status,
      orderId,
      verified: Boolean(verified.verified),
      emailNotification: verified.emailNotification || null,
      whatsappNotification: verified.whatsappNotification || null
    });
  } catch (err) {
    console.error('Error in /api/cashfree-webhook:', err.message);
    return res.status(500).json({ success: false, message: 'Webhook server error.' });
  }
}

handler.config = {
  api: {
    bodyParser: false
  }
};

module.exports = handler;
