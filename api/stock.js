/**
 * CB TRENDZ — Vercel Serverless Saree Stock Endpoint
 * GET /api/stock -> returns { success: true, outOfStockKeys: [...], remainingByKey: {...} }
 */
'use strict';

const { getStockState } = require('./_stock');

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

  const state = await getStockState();
  return res.status(200).json({
    success: true,
    outOfStockKeys: state.outOfStockKeys,
    remainingByKey: state.remainingByKey
  });
};
