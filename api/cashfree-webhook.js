/**
 * CB TRENDZ — Vercel Serverless Cashfree Webhook Endpoint
 * POST /api/cashfree-webhook
 *
 * Verifies Cashfree HMAC-SHA256 webhook signature and triggers automatic
 * server-side WhatsApp order + saree photo notification even if the user
 * closes the browser immediately after payment.
 */
'use strict';

const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { sendOrderWhatsAppNotification } = require('./_whatsapp');
const { sendOrderEmailNotification } = require('./_mailer');

function isPlaceholderKey(key) {
  if (!key) return true;
  const lower = String(key).toLowerCase();
  return lower.includes('your') || lower.includes('dummy') || lower.includes('placeholder');
}

function getCashfreeConfig() {
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();
  let env = (process.env.CASHFREE_ENV || 'TEST').trim().toUpperCase();
  if (secretKey.startsWith('cfsk_ma_prod_')) env = 'PRODUCTION';
  else if (secretKey.startsWith('cfsk_ma_test_')) env = 'TEST';

  const apiVersion = (process.env.CASHFREE_API_VERSION || '2023-08-01').trim();
  const isConfigured = Boolean(appId && secretKey && !isPlaceholderKey(appId) && !isPlaceholderKey(secretKey));
  const baseUrl = env === 'PRODUCTION' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
  return { appId, secretKey, env, apiVersion, isConfigured, baseUrl };
}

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
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];

    if (cf.isConfigured) {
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
        return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
      }
    }

    const eventType = payload.type || payload.event;
    const orderData = payload.data?.order || {};
    const paymentData = payload.data?.payment || {};
    const customerData = payload.data?.customer_details || {};
    const orderId = orderData.order_id;

    if (!orderId) {
      return res.status(200).json({ status: 'ignored_no_order_id' });
    }

    const isSuccess =
      eventType === 'PAYMENT_SUCCESS_WEBHOOK' ||
      paymentData.payment_status === 'SUCCESS';

    if (!isSuccess) {
      return res.status(200).json({ status: 'ok', eventType });
    }

    let orderTags = orderData.order_tags || null;
    let resolvedAmount = orderData.order_amount;
    let resolvedCustomer = customerData;

    // Fetch full Cashfree order tags if webhook omitted order_tags
    if ((!orderTags || !orderTags.items_summary) && cf.isConfigured) {
      try {
        const orderRes = await fetch(`${cf.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
          method: 'GET',
          headers: {
            'x-client-id': cf.appId,
            'x-client-secret': cf.secretKey,
            'x-api-version': cf.apiVersion
          }
        });
        if (orderRes.ok) {
          const fullOrder = await orderRes.json();
          orderTags = fullOrder.order_tags || orderTags;
          resolvedAmount = fullOrder.order_amount || resolvedAmount;
          resolvedCustomer = fullOrder.customer_details || resolvedCustomer;
        }
      } catch (e) {
        console.warn('Webhook order fetch fallback error:', e.message);
      }
    }

    const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
    const host = (req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    const siteOrigin = host ? `${proto}://${host}` : undefined;

    const notifyPayload = {
      orderId,
      amount: resolvedAmount,
      paymentId: String(paymentData.cf_payment_id || `cf_${Date.now()}`),
      transactionRef: paymentData.bank_reference || paymentData.cf_payment_id || orderId,
      paymentMethod: paymentData.payment_group
        ? `Cashfree (${String(paymentData.payment_group).toUpperCase()})`
        : 'Cashfree',
      order_tags: orderTags,
      customer_details: resolvedCustomer
    };

    const [whatsappNotification, emailNotification] = await Promise.all([
      sendOrderWhatsAppNotification(notifyPayload, { siteOrigin }),
      sendOrderEmailNotification(notifyPayload, { siteOrigin })
    ]);

    return res.status(200).json({ status: 'ok', orderId, whatsappNotification, emailNotification });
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
