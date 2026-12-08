/**
 * CB TRENDZ — Server-Side Zero-Click WhatsApp Order & Saree Photo Dispatcher
 *
 * Automatically sends a WhatsApp message + actual saree image attachment when a
 * Cashfree payment succeeds, without requiring any click from the customer.
 *
 * Supported providers (configured via environment variables):
 *   1. Meta WhatsApp Cloud API (Official):
 *      - WHATSAPP_ACCESS_TOKEN (or META_WHATSAPP_TOKEN)
 *      - WHATSAPP_PHONE_NUMBER_ID
 *      - WHATSAPP_RECIPIENT_PHONE (defaults to STORE_PHONE or 918778522690)
 *      - Optional: WHATSAPP_TEMPLATE_NAME (for outside-24h template delivery)
 *   2. UltraMsg (WhatsApp Web API — sends directly from your WhatsApp number):
 *      - ULTRAMSG_INSTANCE_ID
 *      - ULTRAMSG_TOKEN
 *   3. Twilio WhatsApp API:
 *      - TWILIO_ACCOUNT_SID
 *      - TWILIO_AUTH_TOKEN
 *      - TWILIO_WHATSAPP_FROM (e.g. whatsapp:+14155238886)
 */
'use strict';

const DEFAULT_STORE_PHONE = '918778522690';
const DEFAULT_SITE_URL = 'https://cb-trendz.vercel.app';
const FALLBACK_PHOTO_PATH = 'images/IMG_6555_enhanced_straight.jpg';

// In-memory idempotency guard for warm server/serverless processes
const dispatchedOrders = new Map();

function normalizeWhatsAppPhone(phone, fallback = DEFAULT_STORE_PHONE) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function buildPublicPhotoUrl(photoPath, siteOrigin) {
  const raw = String(photoPath || '').trim() || FALLBACK_PHOTO_PATH;
  if (/^https?:\/\//i.test(raw)) {
    return encodeURI(raw);
  }
  const base = (process.env.PUBLIC_SITE_URL || siteOrigin || DEFAULT_SITE_URL)
    .trim()
    .replace(/\/+$/, '');
  const cleanRel = raw
    .replace(/^\/+/, '')
    .split('/')
    .map(seg => encodeURIComponent(decodeSafe(seg)))
    .join('/');
  return `${base}/${cleanRel}`;
}

function decodeSafe(str) {
  try {
    return decodeURIComponent(str);
  } catch (_) {
    return str;
  }
}

function formatOrderCaption(orderInfo, photoUrl) {
  const tags = orderInfo.order_tags || {};
  const cust = orderInfo.customer_details || {};

  const orderId = orderInfo.orderId || orderInfo.order_id || 'N/A';
  const amount = Number(orderInfo.amount || orderInfo.order_amount || 0);
  const txnRef = orderInfo.transactionRef || orderInfo.paymentId || orderId;
  const payMethod = orderInfo.paymentMethod || 'Cashfree';

  const itemsText = tags.items_summary || orderInfo.itemsSummary || 'CB Trendz Saree';
  const custName = cust.customer_name || tags.cust_name || orderInfo.customerName || 'Customer';
  const custPhone = cust.customer_phone || tags.cust_phone || orderInfo.customerPhone || 'N/A';
  const custAddress = tags.cust_address || orderInfo.customerAddress || '';

  return [
    `🛍️ *NEW CONFIRMED ORDER — CB TRENDZ*`,
    `🆔 *Order ID:* ${orderId}`,
    `👘 *Saree(s):* ${itemsText}`,
    `💰 *Paid Amount:* ₹${amount.toLocaleString('en-IN')} (${payMethod})`,
    `🔢 *Transaction Ref:* ${txnRef}`,
    `👤 *Customer:* ${custName}`,
    `📞 *Phone:* ${custPhone}`,
    custAddress && custAddress !== 'N/A' ? `🏠 *Address:* ${custAddress}` : '',
    `📸 *Saree Photo:* ${photoUrl}`
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 1020);
}

async function postJsonWithTimeout(url, options, timeoutMs = 5500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    let data = {};
    try {
      data = JSON.parse(text);
    } catch (_) {
      data = { raw: text };
    }
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaMetaCloud(toPhone, photoUrl, caption, orderInfo) {
  const token = (process.env.WHATSAPP_ACCESS_TOKEN || process.env.META_WHATSAPP_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const templateName = (process.env.WHATSAPP_TEMPLATE_NAME || '').trim();
  const apiVersion = (process.env.WHATSAPP_API_VERSION || 'v21.0').trim();

  const endpoint = `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`;

  const payload = templateName
    ? {
        messaging_product: 'whatsapp',
        to: toPhone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: (process.env.WHATSAPP_TEMPLATE_LANG || 'en').trim() },
          components: [
            {
              type: 'header',
              parameters: [{ type: 'image', image: { link: photoUrl } }]
            },
            {
              type: 'body',
              parameters: [
                { type: 'text', text: String(orderInfo.orderId || orderInfo.order_id || 'N/A') },
                { type: 'text', text: String((orderInfo.order_tags && orderInfo.order_tags.items_summary) || 'CB Trendz Saree') },
                { type: 'text', text: `Rs.${Number(orderInfo.amount || orderInfo.order_amount || 0)}` },
                { type: 'text', text: String((orderInfo.customer_details && orderInfo.customer_details.customer_name) || (orderInfo.order_tags && orderInfo.order_tags.cust_name) || 'Customer') }
              ]
            }
          ]
        }
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: toPhone,
        type: 'image',
        image: {
          link: photoUrl,
          caption
        }
      };

  const res = await postJsonWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return {
    provider: 'meta_cloud_api',
    ok: res.ok,
    messageId: res.data?.messages?.[0]?.id || null,
    error: res.ok ? null : (res.data?.error?.message || `HTTP ${res.status}`)
  };
}

async function sendViaUltraMsg(toPhone, photoUrl, caption) {
  const instanceId = (process.env.ULTRAMSG_INSTANCE_ID || '').trim();
  const token = (process.env.ULTRAMSG_TOKEN || '').trim();
  const endpoint = `https://api.ultramsg.com/${encodeURIComponent(instanceId)}/messages/image`;

  const params = new URLSearchParams({
    token,
    to: toPhone,
    image: photoUrl,
    caption
  });

  const res = await postJsonWithTimeout(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });

  const sentOk = res.ok && (res.data?.sent === 'true' || res.data?.sent === true || Boolean(res.data?.id));
  return {
    provider: 'ultramsg',
    ok: sentOk,
    messageId: res.data?.id ? String(res.data.id) : null,
    error: sentOk ? null : (res.data?.error || res.data?.message || `HTTP ${res.status}`)
  };
}

async function sendViaTwilio(toPhone, photoUrl, caption) {
  const sid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const auth = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const from = (process.env.TWILIO_WHATSAPP_FROM || '').trim();
  const normalizedFrom = from.startsWith('whatsapp:') ? from : `whatsapp:+${from.replace(/\D/g, '')}`;
  const normalizedTo = `whatsapp:+${toPhone}`;

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;
  const params = new URLSearchParams({
    From: normalizedFrom,
    To: normalizedTo,
    Body: caption,
    MediaUrl: photoUrl
  });

  const basicAuth = Buffer.from(`${sid}:${auth}`).toString('base64');
  const res = await postJsonWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${basicAuth}`
    },
    body: params.toString()
  });

  return {
    provider: 'twilio',
    ok: res.ok,
    messageId: res.data?.sid || null,
    error: res.ok ? null : (res.data?.message || `HTTP ${res.status}`)
  };
}

function resolveWhatsAppProvider() {
  if (
    (process.env.WHATSAPP_ACCESS_TOKEN || process.env.META_WHATSAPP_TOKEN || '').trim() &&
    (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim()
  ) {
    return { name: 'meta_cloud_api', send: sendViaMetaCloud };
  }
  if (
    (process.env.ULTRAMSG_INSTANCE_ID || '').trim() &&
    (process.env.ULTRAMSG_TOKEN || '').trim()
  ) {
    return { name: 'ultramsg', send: sendViaUltraMsg };
  }
  if (
    (process.env.TWILIO_ACCOUNT_SID || '').trim() &&
    (process.env.TWILIO_AUTH_TOKEN || '').trim() &&
    (process.env.TWILIO_WHATSAPP_FROM || '').trim()
  ) {
    return { name: 'twilio', send: sendViaTwilio };
  }
  return null;
}

function getWhatsAppConfigStatus() {
  const provider = resolveWhatsAppProvider();
  const recipientPhone = normalizeWhatsAppPhone(
    process.env.WHATSAPP_RECIPIENT_PHONE || process.env.STORE_PHONE || DEFAULT_STORE_PHONE
  );
  return {
    configured: Boolean(provider),
    provider: provider ? provider.name : null,
    recipientPhone
  };
}

/**
 * Automatically dispatches the paid order summary + saree image via configured WhatsApp API.
 * Safe to invoke from both webhook and verify-payment endpoints (deduplicated per orderId).
 */
async function sendOrderWhatsAppNotification(orderInfo, options = {}) {
  const orderId = String(orderInfo.orderId || orderInfo.order_id || '').trim();
  const status = getWhatsAppConfigStatus();

  if (!orderId) {
    return { configured: status.configured, sent: false, provider: status.provider, reason: 'missing_order_id' };
  }

  if (dispatchedOrders.has(orderId) && !options.force) {
    return dispatchedOrders.get(orderId);
  }

  if (!status.configured) {
    return {
      configured: false,
      sent: false,
      provider: null,
      recipientPhone: status.recipientPhone,
      reason: 'whatsapp_api_not_configured'
    };
  }

  const provider = resolveWhatsAppProvider();
  const photoPath =
    (orderInfo.order_tags && orderInfo.order_tags.photo_path) ||
    orderInfo.photoPath ||
    FALLBACK_PHOTO_PATH;
  const photoUrl = buildPublicPhotoUrl(photoPath, options.siteOrigin);
  const caption = formatOrderCaption(orderInfo, photoUrl);

  const recipients = [status.recipientPhone];
  if (String(process.env.WHATSAPP_SEND_CUSTOMER_COPY || '').toLowerCase() === 'true') {
    const custRaw =
      (orderInfo.customer_details && orderInfo.customer_details.customer_phone) ||
      (orderInfo.order_tags && orderInfo.order_tags.cust_phone) ||
      orderInfo.customerPhone;
    const custNormalized = normalizeWhatsAppPhone(custRaw, '');
    if (custNormalized && custNormalized !== status.recipientPhone) {
      recipients.push(custNormalized);
    }
  }

  try {
    const results = [];
    for (const phone of recipients) {
      const result = await provider.send(phone, photoUrl, caption, orderInfo);
      results.push({ phone, ...result });
    }

    const primary = results[0];
    const summary = {
      configured: true,
      sent: Boolean(primary && primary.ok),
      provider: provider.name,
      recipientPhone: status.recipientPhone,
      photoUrl,
      messageId: primary ? primary.messageId : null,
      error: primary ? primary.error : null
    };

    if (summary.sent) {
      if (dispatchedOrders.size > 500) {
        const oldestKey = dispatchedOrders.keys().next().value;
        dispatchedOrders.delete(oldestKey);
      }
      dispatchedOrders.set(orderId, summary);
    }

    return summary;
  } catch (err) {
    console.error('WhatsApp auto-send error:', err.message);
    return {
      configured: true,
      sent: false,
      provider: provider.name,
      recipientPhone: status.recipientPhone,
      photoUrl,
      error: err.message || 'Failed to reach WhatsApp provider'
    };
  }
}

module.exports = {
  sendOrderWhatsAppNotification,
  getWhatsAppConfigStatus,
  buildPublicPhotoUrl,
  normalizeWhatsAppPhone
};
