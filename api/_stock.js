/**
 * CB TRENDZ — Per-Color Saree Stock Tracker
 *
 * Tracks stock per saree + color variant (`"<productId>:<colorId>"`) so buying
 * one color marks only that color Out of Stock while other colors remain in stock.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { SERVER_CATALOG } = require('./_catalog');

const DATA_DIR = path.join(__dirname, '..', 'server', 'data');
const STOCK_FILE = path.join(DATA_DIR, 'out-of-stock-colors.json');

const memoryOutOfStockKeys = new Set();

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

function saveToDisk(keysArray) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STOCK_FILE, JSON.stringify(keysArray, null, 2), 'utf8');
    return true;
  } catch (_) {
    return false;
  }
}

function resolveVariantKey(item) {
  if (!item) return null;
  const id = parseInt(item.id, 10);
  if (!(id > 0)) return null;

  const product = SERVER_CATALOG[id];
  const explicitColor = String(item.colorId || '').trim().toLowerCase();
  if (explicitColor) {
    return `${id}:${explicitColor}`;
  }

  if (product && Array.isArray(product.colors) && product.colors.length > 0) {
    const colorNameLower = String(item.color || '').trim().toLowerCase();
    const itemNameLower = String(item.name || '').trim().toLowerCase();
    const imgLower = String(item.image || '').trim().toLowerCase();

    const matched = product.colors.find(c => {
      if (colorNameLower && (c.id.toLowerCase() === colorNameLower || (c.name || '').toLowerCase() === colorNameLower)) {
        return true;
      }
      if (itemNameLower && c.name && itemNameLower.includes(c.name.toLowerCase())) {
        return true;
      }
      if (imgLower && c.image && imgLower.includes(path.basename(c.image).toLowerCase())) {
        return true;
      }
      return false;
    });

    const resolvedColorId = matched ? matched.id : (product.selectedColor || product.colors[0].id);
    return `${id}:${String(resolvedColorId).toLowerCase()}`;
  }

  return `${id}:default`;
}

function getOutOfStockKeys() {
  const diskKeys = loadFromDisk();
  diskKeys.forEach(k => {
    const clean = String(k || '').trim().toLowerCase();
    if (clean) memoryOutOfStockKeys.add(clean);
  });
  return Array.from(memoryOutOfStockKeys).sort();
}

function markItemsOutOfStock(items) {
  if (!Array.isArray(items) || items.length === 0) return getOutOfStockKeys();
  const current = new Set(getOutOfStockKeys());
  let changed = false;

  items.forEach(item => {
    const key = resolveVariantKey(item);
    if (key && !current.has(key)) {
      current.add(key);
      memoryOutOfStockKeys.add(key);
      changed = true;
    }
  });

  const result = Array.from(current).sort();
  if (changed) {
    saveToDisk(result);
  }
  return result;
}

module.exports = {
  resolveVariantKey,
  getOutOfStockKeys,
  markItemsOutOfStock
};
