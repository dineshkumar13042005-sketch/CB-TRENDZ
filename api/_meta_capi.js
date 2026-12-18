/**
 * CB TRENDZ — Meta Conversions API (CAPI) Server-Side Helper
 *
 * Sends deduplicated standard events (PageView, ViewContent, AddToCart,
 * InitiateCheckout, Purchase) to Meta Graph API with SHA-256 hashed user_data.
 *
 * Security & Cashfree Protection:
 *  - Access token is read strictly from server-side process.env.META_CAPI_ACCESS_TOKEN.
 *  - Purchase events are idempotent per orderId and only dispatched from backend-verified
 *    Cashfree payment flows.
 *  - Never throws or blocks Cashfree verification if Meta Graph API is unconfigured or unreachable.
 */
'use strict';

const crypto = require('crypto');

const META_GRAPH_VERSION = 'v21.0';
const DEFAULT_PIXEL_ID = '1829985838208587';

// Server-side idempotency & concurrency guards for Purchase events
const dispatchedPurchases = new Map();
const inFlightPurchases = new Map();

function sha256Normalize(value) {
  const clean = String(value || '').trim().toLowerCase();
  if (!clean) return undefined;
  return crypto.createHash('sha256').update(clean).digest('hex');
}

function normalizePhoneForMeta(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return undefined;
  const full = digits.length === 10 ? `91${digits}` : digits;
  return sha256Normalize(full);
}

function splitCustomerName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { fn: undefined, ln: undefined };
  if (parts.length === 1) return { fn: sha256Normalize(parts[0]), ln: undefined };
  return {
    fn: sha256Normalize(parts[0]),
    ln: sha256Normalize(parts.slice(1).join(' '))
  };
}

function parseCookies(cookieHeader) {
  const cookies = {};
  String(cookieHeader || '').split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const key = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      if (key) cookies[key] = decodeURIComponent(val || '');
    }
  });
  return cookies;
}

function extractRequestMeta(req) {
  if (!req || !req.headers) return {};
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = forwarded
    ? String(forwarded).split(',')[0].trim()
    : (req.socket && req.socket.remoteAddress) || '';
  const clientIp = rawIp.replace(/^::ffff:/, '');
  const userAgent = req.headers['user-agent'] || '';
  const referer = req.headers.referer || req.headers.origin || '';
  const cookies = parseCookies(req.headers.cookie);

  return {
    clientIp: clientIp || undefined,
    userAgent: userAgent || undefined,
    eventSourceUrl: referer || undefined,
    fbp: cookies._fbp || req.headers['x-meta-fbp'] || undefined,
    fbc: cookies._fbc || req.headers['x-meta-fbc'] || undefined
  };
}

function getMetaCapiConfig() {
  const pixelId = (process.env.META_PIXEL_ID || DEFAULT_PIXEL_ID).trim();
  const accessToken = (process.env.META_CAPI_ACCESS_TOKEN || '').trim();
  const testEventCode = (process.env.META_TEST_EVENT_CODE || '').trim();
  const isConfigured = Boolean(
    pixelId &&
    accessToken &&
    !accessToken.toLowerCase().includes('your_')
  );

  return {
    pixelId,
    accessToken,
    testEventCode,
    isConfigured
  };
}

function buildUserData(customer = {}, reqMeta = {}) {
  const { fn, ln } = splitCustomerName(customer.name);
  const cityClean = String(customer.city || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const stateClean = String(customer.state || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const zipClean = String(customer.pincode || '').trim().toLowerCase().replace(/\s+/g, '');

  const userData = {};
  const em = sha256Normalize(customer.email);
  const ph = normalizePhoneForMeta(customer.phone);
  const ct = cityClean ? sha256Normalize(cityClean) : undefined;
  const st = stateClean ? sha256Normalize(stateClean) : undefined;
  const zp = zipClean ? sha256Normalize(zipClean) : undefined;
  const country = sha256Normalize('in');

  if (em) userData.em = [em];
  if (ph) userData.ph = [ph];
  if (fn) userData.fn = [fn];
  if (ln) userData.ln = [ln];
  if (ct) userData.ct = [ct];
  if (st) userData.st = [st];
  if (zp) userData.zp = [zp];
  if (country) userData.country = [country];

  if (reqMeta.clientIp) userData.client_ip_address = reqMeta.clientIp;
  if (reqMeta.userAgent) userData.client_user_agent = reqMeta.userAgent;
  if (reqMeta.fbp) userData.fbp = String(reqMeta.fbp);
  if (reqMeta.fbc) userData.fbc = String(reqMeta.fbc);

  return userData;
}

async function dispatchMetaCapiEvent(eventPayload) {
  const cfg = getMetaCapiConfig();
  if (!cfg.isConfigured) {
    return {
      sent: false,
      skipped: true,
      reason: 'META_CAPI_ACCESS_TOKEN not configured'
    };
  }

  const body = {
    data: [eventPayload]
  };
  if (cfg.testEventCode) {
    body.test_event_code = cfg.testEventCode;
  }

  const endpoint = `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(cfg.pixelId)}/events?access_token=${encodeURIComponent(cfg.accessToken)}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.warn(`[Meta CAPI] ${eventPayload.event_name} failed (${res.status}):`, json.error?.message || json);
      return {
        sent: false,
        status: res.status,
        error: json.error?.message || 'Meta Graph API error'
      };
    }
    return {
      sent: true,
      eventId: eventPayload.event_id,
      eventsReceived: json.events_received || 1,
      fbtraceId: json.fbtrace_id || null
    };
  } catch (err) {
    console.warn(`[Meta CAPI] ${eventPayload.event_name} network error:`, err.message);
    return {
      sent: false,
      error: err.message
    };
  }
}

async function sendMetaStandardCapiEvent({ eventName, eventId, eventSourceUrl, customData, reqMeta = {} }) {
  const allowed = new Set(['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout']);
  if (!allowed.has(eventName)) {
    return { sent: false, rejected: true, reason: 'Unsupported browser-forwarded CAPI event' };
  }
  if (!eventId) {
    return { sent: false, rejected: true, reason: 'eventId is required for deduplication' };
  }

  const payload = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: String(eventId),
    action_source: 'website',
    event_source_url: eventSourceUrl || reqMeta.eventSourceUrl || 'https://www.cbtrendz.com/',
    user_data: buildUserData({}, reqMeta),
    custom_data: customData && typeof customData === 'object' ? customData : undefined
  };

  return dispatchMetaCapiEvent(payload);
}

/**
 * Sends a deduplicated Purchase event to Meta CAPI strictly for backend-verified PAID orders.
 * Enforces single-flight + per-orderId idempotency so retries, polling, or webhooks never duplicate.
 */
async function sendMetaPurchaseCapiEvent(orderInfo, options = {}) {
  const orderId = String(orderInfo?.orderId || '').trim();
  const eventId = orderId ? `purchase_${orderId}` : `purchase_${Date.now()}`;

  if (!orderInfo || orderInfo.verifiedPaid !== true || !orderId) {
    return { sent: false, skipped: true, eventId, reason: 'Order is not backend-verified PAID' };
  }

  if (dispatchedPurchases.has(orderId)) {
    return {
      ...dispatchedPurchases.get(orderId),
      deduplicated: true,
      eventId
    };
  }

  if (inFlightPurchases.has(orderId)) {
    return inFlightPurchases.get(orderId);
  }

  const task = (async () => {
    const items = Array.isArray(orderInfo.items) ? orderInfo.items : [];
    const contentIds = items.map(it => String(it.id)).filter(Boolean);
    const contents = items.map(it => ({
      id: String(it.id || 'saree'),
      quantity: Math.max(1, parseInt(it.quantity, 10) || 1),
      item_price: Number(it.price || 0)
    }));
    const numItems = contents.reduce((sum, c) => sum + c.quantity, 0) || 1;
    const finalValue = Number(orderInfo.amount || orderInfo.paymentAmount || 0);

    const payload = {
      event_name: 'Purchase',
      event_time: Math.floor(
        (orderInfo.paidAt ? new Date(orderInfo.paidAt).getTime() : Date.now()) / 1000
      ) || Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: 'website',
      event_source_url: options.eventSourceUrl || options.reqMeta?.eventSourceUrl || `${options.siteOrigin || 'https://www.cbtrendz.com'}/payment-return.html`,
      user_data: buildUserData(orderInfo.customer || {}, options.reqMeta || {}),
      custom_data: {
        currency: 'INR',
        value: finalValue,
        order_id: orderId,
        content_type: 'product',
        content_ids: contentIds.length ? contentIds : ['saree'],
        contents,
        num_items: numItems
      }
    };

    const result = await dispatchMetaCapiEvent(payload);
    if (result.sent) {
      dispatchedPurchases.set(orderId, result);
    }
    return { ...result, eventId };
  })();

  inFlightPurchases.set(orderId, task);
  try {
    return await task;
  } finally {
    inFlightPurchases.delete(orderId);
  }
}

module.exports = {
  DEFAULT_PIXEL_ID,
  getMetaCapiConfig,
  extractRequestMeta,
  sendMetaStandardCapiEvent,
  sendMetaPurchaseCapiEvent
};
