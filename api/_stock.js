/**
 * CB TRENDZ — Per-Saree & Per-Color Stock Tracker
 *
 * - Sarees with explicit multi-piece stock (id: 1 => 2, id: 2 => 4) decrement per purchase
 *   until reaching 0 (Out of Stock).
 * - All remaining sarees & color variants default to 1 piece: once purchased in a
 *   verified PAID order, that saree/color immediately becomes Out of Stock for the next user.
 *
 * Persistence:
 * - Optional Vercel KV / Upstash Redis REST (if KV_REST_API_URL + KV_REST_API_TOKEN
 *   or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set) for global serverless persistence.
 * - Local disk (`server/data/stock-state.json`) when writable (Node/Express).
 * - Warm in-memory fallback.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { SERVER_CATALOG } = require('./_catalog');

const DATA_DIR = path.join(__dirname, '..', 'server', 'data');
const STOCK_FILE = path.join(DATA_DIR, 'stock-state.json');
const REDIS_KEY = 'cbtrendz:stock_state_v1';

const INITIAL_STOCK_BY_ID = {
  1: 0,
  2: 4,
  14: 0
};

const memoryState = {
  remainingByKey: {},
  outOfStockKeys: []
};

function getInitialStockForId(id) {
  return INITIAL_STOCK_BY_ID[Number(id)] || 1;
}

function getRedisConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

function normalizeState(rawState) {
  const state = rawState && typeof rawState === 'object' ? rawState : {};
  const remainingByKey = state.remainingByKey && typeof state.remainingByKey === 'object'
    ? { ...state.remainingByKey }
    : {};
  const outSet = new Set(
    Array.isArray(state.outOfStockKeys)
      ? state.outOfStockKeys.map(k => String(k || '').trim().toLowerCase()).filter(Boolean)
      : []
  );

  Object.keys(remainingByKey).forEach(k => {
    if (Number(remainingByKey[k]) <= 0) {
      outSet.add(String(k).toLowerCase());
    }
  });

  Object.entries(INITIAL_STOCK_BY_ID).forEach(([id, qty]) => {
    if (Number(qty) <= 0) {
      const prod = SERVER_CATALOG[Number(id)];
      if (prod && Array.isArray(prod.colors) && prod.colors.length > 0) {
        prod.colors.forEach(c => {
          const k = `${id}:${String(c.id).toLowerCase()}`;
          remainingByKey[k] = 0;
          outSet.add(k);
        });
      } else {
        const k = `${id}:default`;
        remainingByKey[k] = 0;
        outSet.add(k);
      }
    }
  });

  return {
    remainingByKey,
    outOfStockKeys: Array.from(outSet).sort()
  };
}

function loadFromDisk() {
  try {
    if (!fs.existsSync(STOCK_FILE)) return null;
    const raw = fs.readFileSync(STOCK_FILE, 'utf8');
    return normalizeState(JSON.parse(raw));
  } catch (_) {
    return null;
  }
}

function saveToDisk(state) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STOCK_FILE, JSON.stringify(state, null, 2), 'utf8');
    return true;
  } catch (_) {
    return false;
  }
}

async function loadState() {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redis.token}` }
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.result) {
          const parsed = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
          const norm = normalizeState(parsed);
          memoryState.remainingByKey = norm.remainingByKey;
          memoryState.outOfStockKeys = norm.outOfStockKeys;
          return norm;
        }
      }
    } catch (_) { }
  }

  const disk = loadFromDisk();
  if (disk) {
    memoryState.remainingByKey = disk.remainingByKey;
    memoryState.outOfStockKeys = disk.outOfStockKeys;
  }
  return normalizeState(memoryState);
}

async function saveState(state) {
  const norm = normalizeState(state);
  memoryState.remainingByKey = norm.remainingByKey;
  memoryState.outOfStockKeys = norm.outOfStockKeys;
  saveToDisk(norm);

  const redis = getRedisConfig();
  if (redis) {
    try {
      await fetch(`${redis.url}/set/${encodeURIComponent(REDIS_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(JSON.stringify(norm))
      });
    } catch (_) { }
  }
  return norm;
}

function resolveVariantKey(item) {
  if (!item) return null;
  const id = parseInt(item.id, 10);
  if (!(id > 0)) return null;

  const product = SERVER_CATALOG[id];
  const explicitColor = String(item.colorId || '').trim().toLowerCase();
  if (explicitColor) {
    return { id, key: `${id}:${explicitColor}` };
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
    return { id, key: `${id}:${String(resolvedColorId).toLowerCase()}` };
  }

  return { id, key: `${id}:default` };
}

async function getStockState() {
  return loadState();
}

async function getOutOfStockKeys() {
  const st = await loadState();
  return st.outOfStockKeys;
}

async function markItemsOutOfStock(items) {
  const current = await loadState();
  if (!Array.isArray(items) || items.length === 0) return current;

  const nextRemaining = { ...current.remainingByKey };
  const outSet = new Set(current.outOfStockKeys);

  items.forEach(item => {
    const resolved = resolveVariantKey(item);
    if (!resolved) return;
    const { id, key } = resolved;
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    const starting = nextRemaining[key] !== undefined
      ? Number(nextRemaining[key])
      : (outSet.has(key) ? 0 : getInitialStockForId(id));

    const updated = Math.max(0, starting - qty);
    nextRemaining[key] = updated;
    if (updated <= 0) {
      outSet.add(key);
    }
  });

  return saveState({
    remainingByKey: nextRemaining,
    outOfStockKeys: Array.from(outSet)
  });
}

module.exports = {
  INITIAL_STOCK_BY_ID,
  resolveVariantKey,
  getStockState,
  getOutOfStockKeys,
  markItemsOutOfStock
};
