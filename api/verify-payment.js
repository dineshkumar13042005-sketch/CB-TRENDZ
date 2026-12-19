/**
 * CB TRENDZ — Vercel Serverless Cashfree Payment Verification Endpoint
 * GET  /api/verify-payment?order_id=CBT_...
 * POST /api/verify-payment  { orderId: "CBT_..." }
 */
'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const {
  getCashfreeConfig,
  resolveSiteOrigin,
  fetchCashfreeOrderAndPayments,
  verifyAndNotifyCashfreeOrder
} = require('./_cashfree');
const { extractRequestMeta } = require('./_meta_capi');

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

    const fetched = await fetchCashfreeOrderAndPayments(orderId, cf);
    if (!fetched.ok) {
      if (fetched.overloaded) {
        return res.status(503).json({
          success: false,
          status: 'BUSY',
          orderId,
          message: 'Payment verification is busy due to high traffic. Checking again shortly...'
        });
      }
      return res.status(fetched.httpStatus === 404 ? 404 : 502).json({
        success: false,
        status: fetched.httpStatus === 404 ? 'NOT_FOUND' : 'ERROR',
        orderId,
        message: fetched.orderData?.message || `Order ${orderId} could not be verified with Cashfree.`
      });
    }

    const { orderData, paymentsList } = fetched;

    if (orderData.order_status === 'PAID') {
      const result = await verifyAndNotifyCashfreeOrder(orderData, paymentsList, {
        siteOrigin: resolveSiteOrigin(req),
        reqMeta: extractRequestMeta(req)
      });

      if (!result.verified) {
        return res.status(200).json({
          success: result.status === 'PENDING',
          status: result.status,
          orderId: orderData.order_id,
          amount: orderData.order_amount,
          message: result.message
        });
      }

      return res.status(200).json({
        success: true,
        verifiedPaid: true,
        status: 'PAID',
        orderId: result.orderId,
        cfOrderId: result.cfOrderId,
        paymentId: result.paymentId,
        transactionRef: result.transactionRef,
        amount: result.amount,
        currency: result.currency,
        paymentMethod: result.paymentMethod,
        paidAt: result.paidAt,
        order: {
          orderId: result.orderId,
          items: result.items,
          customer: result.customer,
          subtotalInINR: result.subtotalInINR,
          deliveryCharge: result.deliveryCharge
        },
        order_tags: result.order_tags,
        customer_details: result.customer_details,
        whatsappNotification: result.whatsappNotification,
        emailNotification: result.emailNotification,
        metaPurchase: result.metaPurchase,
        outOfStockKeys: result.outOfStockKeys,
        remainingByKey: result.remainingByKey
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
    return res.status(503).json({
      success: false,
      status: 'BUSY',
      message: 'Payment verification is busy right now. Please wait a moment and try again.'
    });
  }
};
