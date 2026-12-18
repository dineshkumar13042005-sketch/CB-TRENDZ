/**
 * CB TRENDZ — Vercel Serverless Meta Conversions API Endpoint
 * POST /api/meta-capi
 *
 * Receives browser-matched eventName + eventId for non-Purchase events
 * (PageView, ViewContent, AddToCart, InitiateCheckout) and forwards to Meta CAPI
 * with the same event_id for exact deduplication.
 *
 * Purchase events are NEVER accepted from this endpoint (they are only sent
 * server-side inside verifyAndNotifyCashfreeOrder after Cashfree API verification).
 */
'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const {
  extractRequestMeta,
  sendMetaStandardCapiEvent
} = require('./_meta_capi');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const reqMeta = extractRequestMeta(req);
    if (body.fbp && !reqMeta.fbp) reqMeta.fbp = String(body.fbp);
    if (body.fbc && !reqMeta.fbc) reqMeta.fbc = String(body.fbc);

    const result = await sendMetaStandardCapiEvent({
      eventName: body.eventName,
      eventId: body.eventId,
      eventSourceUrl: body.eventSourceUrl,
      customData: body.customData,
      reqMeta
    });

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (err) {
    console.warn('Error in /api/meta-capi:', err.message);
    return res.status(200).json({ success: false, error: err.message });
  }
};
