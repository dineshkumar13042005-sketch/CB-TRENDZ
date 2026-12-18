/**
 * CB TRENDZ — Saree Stock / Out-of-Stock Tracker
 *
 * Marks a saree (by product ID) as Out of Stock once a verified PAID order
 * completes, and serves the current out-of-stock list via GET /api/stock.
 *
 * Uses file persistence in server/data/out-of-stock.json when filesystem is
 * writable (local Express), plus in-memory state for serverless warm instances.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'server', 'data');
const STOCK_FILE = path.join(DATA_DIR, 'out-of-stock.json');

const memoryOutOfStock = new Set();

function loadFromDisk() {
  try {
    if (!fs.existsSync(STOCK_FILE)) return [];
    const raw = fs.readFileSync(STOCK_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveToDisk(idsArray) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STOCK_FILE, JSON.stringify(idsArray, null, 2), 'utf8');
    return true;
  } catch (_) {
    // Read-only filesystem on serverless (e.g. Vercel /var/task)
    return false;
  }
}

function getOutOfStockIds() {
  const diskIds = loadFromDisk();
  diskIds.forEach(id => {
    const num = parseInt(id, 10);
    if (num > 0) memoryOutOfStock.add(num);
  });
  return Array.from(memoryOutOfStock).sort((a, b) => a - b);
}

function markItemsOutOfStock(items) {
  if (!Array.isArray(items) || items.length === 0) return getOutOfStockIds();
  const current = new Set(getOutOfStockIds());
  let changed = false;

  items.forEach(item => {
    const id = parseInt(item && item.id, 10);
    if (id > 0 && !current.has(id)) {
      current.add(id);
      memoryOutOfStock.add(id);
      changed = true;
    }
  });

  const result = Array.from(current).sort((a, b) => a - b);
  if (changed) {
    saveToDisk(result);
  }
  return result;
}

module.exports = {
  getOutOfStockIds,
  markItemsOutOfStock
};
