/**
 * CB TRENDZ — Vercel Serverless Cashfree Order Creation Endpoint
 * POST /api/create-order
 */
'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const {
  verifyCartItems,
  buildCashfreeOrderTags
} = require('./_catalog');
const {
  getCashfreeConfig,
  fetchWithTimeout,
  isOverloadStatus
} = require('./_cashfree');
const { sendCheckoutInitiatedEmailNotification } = require('./_mailer');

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

    const { verifiedItems, subtotalInINR, deliveryCharge, totalInINR } = verifyCartItems(items, customer && customer.state);
    const orderId = `CBT_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    const orderCreatedAt = new Date().toISOString();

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

      let cfRes;
      try {
        cfRes = await fetchWithTimeout(`${cf.baseUrl}/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-client-id': cf.appId,
            'x-client-secret': cf.secretKey,
            'x-api-version': cf.apiVersion
          },
          body: JSON.stringify(payload)
        }, 15000);
      } catch (apiErr) {
        console.error('Cashfree create-order timeout/network error:', apiErr.message);
        return res.status(503).json({
          success: false,
          code: 'SERVICE_OVERLOADED',
          message: 'Our payment partner is currently busy due to high traffic. Please wait a few seconds and try again.'
        });
      }

      const cfData = await cfRes.json().catch(() => ({}));

      if (!cfRes.ok || !cfData.payment_session_id) {
        console.error('Cashfree create-order failed:', cfRes.status, cfData);
        if (isOverloadStatus(cfRes.status)) {
          return res.status(503).json({
            success: false,
            code: 'SERVICE_OVERLOADED',
            message: 'Our payment partner is experiencing high traffic right now. Please wait a few seconds and try again.'
          });
        }
        return res.status(cfRes.status || 502).json({
          success: false,
          message: cfData.message || 'Unable to start payment right now. Please try again.',
          code: cfData.code || 'CASHFREE_ORDER_ERROR'
        });
      }

      paymentSessionId = cfData.payment_session_id;
      cfOrderId = cfData.cf_order_id;
    }

    await sendCheckoutInitiatedEmailNotification({
      orderId,
      cfOrderId,
      items: verifiedItems,
      subtotalInINR,
      deliveryCharge,
      amount: totalInINR,
      customer: {
        ...cust,
        name: customerName,
        phone: cleanPhone
      },
      createdAt: orderCreatedAt
    }, { siteOrigin: origin }).catch(() => null);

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
    const isClientError = err && /cart|item|valid|empty|stock|price|quantity|json/i.test(err.message || '');
    return res.status(isClientError ? 400 : 503).json({
      success: false,
      code: isClientError ? 'INVALID_ORDER' : 'SERVICE_OVERLOADED',
      message: isClientError
        ? (err.message || 'Please check your cart details and try again.')
        : 'Our store is experiencing high traffic right now. Please wait a few seconds and try again.'
    });
  }
};
