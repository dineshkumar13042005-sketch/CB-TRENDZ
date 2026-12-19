/**
 * CB TRENDZ — Shared Cashfree Server-Side Payment Verification & Notification Helper
 *
 * Strictly verifies Cashfree payment status, payment record, and amount integrity
 * directly against Cashfree PG APIs before permitting admin email notifications.
 */
'use strict';

const { reconstructOrderFromCashfree } = require('./_catalog');
const { sendOrderWhatsAppNotification } = require('./_whatsapp');
const { sendOrderEmailNotification, formatPaymentMethodLabel } = require('./_mailer');
const { sendMetaPurchaseCapiEvent } = require('./_meta_capi');
const { markItemsOutOfStock } = require('./_stock');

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

function resolveSiteOrigin(req) {
  const envUrl = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (envUrl.startsWith('https://')) return envUrl;
  const proto = (req && req.headers && (req.headers['x-forwarded-proto'] || req.protocol) || 'https').split(',')[0].trim();
  const host = (req && req.headers && (req.headers['x-forwarded-host'] || req.headers.host) || '').split(',')[0].trim();
  return host ? `${proto}://${host}` : undefined;
}

const OVERLOAD_HTTP_CODES = new Set([429, 502, 503, 504]);

function isOverloadStatus(status) {
  return OVERLOAD_HTTP_CODES.has(Number(status));
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchCashfreeOrderAndPayments(orderId, cf) {
  const headers = {
    'x-client-id': cf.appId,
    'x-client-secret': cf.secretKey,
    'x-api-version': cf.apiVersion
  };

  let orderRes;
  try {
    orderRes = await fetchWithTimeout(`${cf.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
      method: 'GET',
      headers
    }, 12000);
  } catch (err) {
    return {
      ok: false,
      httpStatus: 503,
      overloaded: true,
      orderData: { message: 'Payment gateway is temporarily busy. Please try again in a few seconds.' }
    };
  }

  const orderData = await orderRes.json().catch(() => ({}));
  if (!orderRes.ok) {
    return {
      ok: false,
      httpStatus: orderRes.status,
      overloaded: isOverloadStatus(orderRes.status),
      orderData
    };
  }

  let paymentsList = null;
  if (orderData.order_status === 'PAID') {
    try {
      const paymentsRes = await fetchWithTimeout(`${cf.baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, {
        method: 'GET',
        headers
      }, 10000);
      if (paymentsRes.ok) {
        const parsed = await paymentsRes.json().catch(() => null);
        if (Array.isArray(parsed)) paymentsList = parsed;
      }
    } catch (err) {
      console.warn(`Unable to fetch Cashfree payments list for ${orderId}:`, err.message);
    }
  }

  return {
    ok: true,
    httpStatus: orderRes.status,
    orderData,
    paymentsList
  };
}

/**
 * Strictly validates that Cashfree order status is PAID, locates a SUCCESS payment
 * entry when available, checks amount consistency against trusted server catalog totals,
 * and triggers admin-only email + WhatsApp notifications once per paid order.
 */
async function verifyAndNotifyCashfreeOrder(orderData, paymentsList, options = {}) {
  const orderId = orderData.order_id;
  if (orderData.order_status !== 'PAID') {
    return { verified: false, status: orderData.order_status };
  }

  let paymentId = `cf_pay_${orderData.cf_order_id || Date.now()}`;
  let bankTxnId = orderId;
  let paymentMethod = 'Cashfree Online';
  let paidAt = new Date().toISOString();
  let paymentAmount = Number(orderData.order_amount);

  if (Array.isArray(paymentsList)) {
    const successPay = paymentsList.find(p => p.payment_status === 'SUCCESS');
    if (!successPay) {
      console.warn(`[Security] Cashfree order ${orderId} reports PAID but has no SUCCESS payment transaction.`);
      return {
        verified: false,
        status: 'PENDING',
        message: 'Awaiting successful payment transaction record from Cashfree.'
      };
    }

    paymentId = String(successPay.cf_payment_id || paymentId);
    bankTxnId = successPay.bank_reference || paymentId;
    paidAt = successPay.payment_completion_time || paidAt;
    if (successPay.payment_amount !== undefined && successPay.payment_amount !== null) {
      paymentAmount = Number(successPay.payment_amount);
    }
    if (successPay.payment_group) {
      paymentMethod = `Cashfree (${String(successPay.payment_group).toUpperCase()})`;
    } else if (successPay.payment_method) {
      paymentMethod = formatPaymentMethodLabel(successPay.payment_method);
    }
  }

  const orderAmount = Number(orderData.order_amount);
  if (!Number.isFinite(paymentAmount) || !Number.isFinite(orderAmount) || Math.abs(paymentAmount - orderAmount) > 0.01) {
    console.error(`[Security] Payment amount mismatch for ${orderId}: paid=${paymentAmount}, order=${orderAmount}`);
    return {
      verified: false,
      status: 'AMOUNT_MISMATCH',
      message: 'Cashfree payment amount does not match the verified order total.'
    };
  }

  const reconstructed = reconstructOrderFromCashfree(orderData);
  const localItems = Array.isArray(options.localItems) && options.localItems.length > 0 ? options.localItems : null;
  const items = reconstructed.items.length > 0 ? reconstructed.items : (localItems || []);

  if (reconstructed.trustedTotalInINR !== null && Math.abs(orderAmount - reconstructed.trustedTotalInINR) > 0.01) {
    console.error(`[Security] Catalog total mismatch for ${orderId}: Cashfree=${orderAmount}, catalog=${reconstructed.trustedTotalInINR}`);
    return {
      verified: false,
      status: 'AMOUNT_MISMATCH',
      message: 'Verified order total mismatch.'
    };
  }

  const customer = options.localCustomer && options.localCustomer.name
    ? { ...reconstructed.customer, ...options.localCustomer }
    : reconstructed.customer;

  const notifyPayload = {
    verifiedPaid: true,
    orderId,
    cfOrderId: orderData.cf_order_id,
    orderCreatedAt: options.orderCreatedAt || reconstructed.orderCreatedAt || paidAt,
    paymentId,
    transactionRef: bankTxnId,
    paymentMethod,
    paymentAmount,
    amount: orderAmount,
    paymentStatus: 'PAID (VERIFIED)',
    paidAt,
    items,
    subtotalInINR: reconstructed.subtotalInINR,
    deliveryCharge: reconstructed.deliveryCharge,
    customer,
    order_tags: orderData.order_tags || null,
    customer_details: orderData.customer_details || null
  };

  const [emailNotification, whatsappNotification, metaPurchase, stockState] = await Promise.all([
    sendOrderEmailNotification(notifyPayload, { siteOrigin: options.siteOrigin }),
    sendOrderWhatsAppNotification(notifyPayload, { siteOrigin: options.siteOrigin }),
    sendMetaPurchaseCapiEvent(notifyPayload, {
      siteOrigin: options.siteOrigin,
      reqMeta: options.reqMeta
    }),
    markItemsOutOfStock(items)
  ]);

  return {
    verified: true,
    verifiedPaid: true,
    status: 'PAID',
    orderId,
    cfOrderId: orderData.cf_order_id,
    paymentId,
    transactionRef: bankTxnId,
    amount: orderAmount,
    currency: orderData.order_currency || 'INR',
    paymentMethod,
    paidAt,
    items,
    outOfStockKeys: stockState ? stockState.outOfStockKeys : [],
    remainingByKey: stockState ? stockState.remainingByKey : {},
    subtotalInINR: reconstructed.subtotalInINR,
    deliveryCharge: reconstructed.deliveryCharge,
    customer,
    order_tags: orderData.order_tags || null,
    customer_details: orderData.customer_details || null,
    emailNotification,
    whatsappNotification,
    metaPurchase
  };
}

module.exports = {
  getCashfreeConfig,
  resolveSiteOrigin,
  isOverloadStatus,
  fetchWithTimeout,
  fetchCashfreeOrderAndPayments,
  verifyAndNotifyCashfreeOrder
};
