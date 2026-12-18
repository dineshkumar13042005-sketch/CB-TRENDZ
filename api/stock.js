/**
 * CB TRENDZ — Vercel Serverless Per-Color Saree Stock Endpoint
 * GET /api/stock -> returns { success: true, outOfStockKeys: ["4:yellow", ...] }
 */
'use strict';

const { getOutOfStockKeys } = require('./_stock');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed. Use GET.' });
  }

  return res.status(200).json({
    success: true,
    outOfStockKeys: getOutOfStockKeys()
  });
};
