/**
 * CB TRENDZ — Vercel Serverless Public Gateway Config Endpoint
 * GET /api/config
 *
 * Returns non-secret public configuration so frontend fetchGatewayConfig()
 * resolves 200 OK cleanly in production without 404 XHR console errors.
 */
'use strict';

const { getCashfreeConfig } = require('./_cashfree');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'public, max-age=300');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const cf = getCashfreeConfig();
  return res.status(200).json({
    success: true,
    storeName: process.env.STORE_NAME || 'CB TRENDZ',
    whatsappNumber: process.env.STORE_PHONE || '918778522690',
    currency: 'INR',
    currencySymbol: '₹',
    primaryGateway: 'cashfree',
    cashfree: {
      isConfigured: cf.isConfigured,
      env: cf.sdkMode,
      apiVersion: cf.apiVersion
    }
  });
};
