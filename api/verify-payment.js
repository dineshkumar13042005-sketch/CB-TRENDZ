/**
 * CB TRENDZ — Vercel Serverless Cashfree Payment Verification Endpoint
 * GET  /api/verify-payment?order_id=CBT_...
 * POST /api/verify-payment  { orderId: "CBT_..." }
 */
'use strict';

const path = require('path');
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

  return { appId, secretKey, env, apiVersion, isConfigured, baseUrl };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use GET or POST.' });
  }

  try {
    const body = req.method === 'POST'
      ? (typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}))
      : {};

    const orderId = String(
      req.query?.order_id ||
      req.query?.orderId ||
      body.order_id ||
      body.orderId ||
      ''
    ).trim();

    if (!orderId) {
      return res.status(400).json({
        success: false,
        status: 'INVALID_REQUEST',
        message: 'order_id is required.'
      });
    }

    const cf = getCashfreeConfig();
    if (!cf.isConfigured) {
      return res.status(200).json({
        success: true,
        status: 'PENDING',
        orderId,
        isSandboxMock: true,
        message: 'Cashfree API credentials are not configured in environment variables.'
      });
    }

    const orderRes = await fetch(`${cf.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
      method: 'GET',
      headers: {
        'x-client-id': cf.appId,
        'x-client-secret': cf.secretKey,
        'x-api-version': cf.apiVersion
      }
    });

    const orderData = await orderRes.json();

    if (!orderRes.ok) {
      return res.status(orderRes.status === 404 ? 404 : 502).json({
        success: false,
        status: orderRes.status === 404 ? 'NOT_FOUND' : 'ERROR',
        orderId,
        message: orderData.message || `Order ${orderId} could not be verified with Cashfree.`
      });
    }

    if (orderData.order_status === 'PAID') {
      let paymentId = `cf_pay_${orderData.cf_order_id || Date.now()}`;
      let bankTxnId = orderData.order_id;
      let paymentMethod = 'Cashfree Online';
      let paidAt = new Date().toISOString();

      try {
        const paymentsRes = await fetch(`${cf.baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, {
          method: 'GET',
          headers: {
            'x-client-id': cf.appId,
            'x-client-secret': cf.secretKey,
            'x-api-version': cf.apiVersion
          }
        });

        if (paymentsRes.ok) {
          const paymentsList = await paymentsRes.json();
          if (Array.isArray(paymentsList) && paymentsList.length > 0) {
            const successPay = paymentsList.find(p => p.payment_status === 'SUCCESS') || paymentsList[0];
            paymentId = String(successPay.cf_payment_id || paymentId);
            bankTxnId = successPay.bank_reference || paymentId;
            paidAt = successPay.payment_completion_time || paidAt;
            if (successPay.payment_group) {
              paymentMethod = `Cashfree (${String(successPay.payment_group).toUpperCase()})`;
            }
          }
        }
      } catch (pErr) {
        console.warn('Unable to fetch Cashfree payments breakdown:', pErr.message);
      }

      const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
      const host = (req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
      const siteOrigin = host ? `${proto}://${host}` : undefined;

      const orderNotifyPayload = {
        orderId: orderData.order_id,
        amount: orderData.order_amount,
        paymentId,
        transactionRef: bankTxnId,
        paymentMethod,
        order_tags: orderData.order_tags || null,
        customer_details: orderData.customer_details || null
      };

      const [whatsappNotification, emailNotification] = await Promise.all([
        sendOrderWhatsAppNotification(orderNotifyPayload, { siteOrigin }),
        sendOrderEmailNotification(orderNotifyPayload, { siteOrigin })
      ]);

      return res.status(200).json({
        success: true,
        status: 'PAID',
        orderId: orderData.order_id,
        cfOrderId: orderData.cf_order_id,
        paymentId,
        transactionRef: bankTxnId,
        amount: orderData.order_amount,
        currency: orderData.order_currency || 'INR',
        paymentMethod,
        paidAt,
        order_tags: orderData.order_tags || null,
        customer_details: orderData.customer_details || null,
        whatsappNotification,
        emailNotification
      });
    }

    if (orderData.order_status === 'EXPIRED' || orderData.order_status === 'TERMINATED') {
      return res.status(200).json({
        success: false,
        status: 'FAILED',
        orderId: orderData.order_id,
        amount: orderData.order_amount,
        message: `Payment ${orderData.order_status.toLowerCase()}. Please retry.`
      });
    }

    return res.status(200).json({
      success: true,
      status: 'PENDING',
      orderId: orderData.order_id,
      amount: orderData.order_amount,
      orderStatus: orderData.order_status,
      message: 'Waiting for payment confirmation from Cashfree...'
    });
  } catch (err) {
    console.error('Error in /api/verify-payment:', err.message);
    return res.status(500).json({
      success: false,
      status: 'ERROR',
      message: err.message || 'Server error verifying Cashfree payment.'
    });
  }
};
