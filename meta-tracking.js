/**
 * CB TRENDZ — Modular Meta Pixel + CAPI Event Deduplication Helper
 *
 * Coordinates browser-side `fbq` events with server-side `/api/meta-capi`
 * using matching `eventID` / `event_id` values so Meta deduplicates accurately.
 *
 * Purchase events ONLY fire when `verifiedPaid === true` from backend Cashfree
 * verification, using deterministic `purchase_<orderId>` and persistent guards.
 */
(function (window, document) {
  'use strict';

  var PIXEL_ID = '1829985838208587';
  var PURCHASE_STORAGE_KEY = 'cbtrendz_meta_tracked_purchases';
  var trackedPurchasesMem = {};
  var pageViewFired = false;
  var lastViewedProductId = null;

  function resolveApiBase() {
    if (
      window.location.protocol === 'file:' ||
      ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
        window.location.port &&
        window.location.port !== '5000')
    ) {
      return 'http://localhost:5000';
    }
    return '';
  }

  function generateEventId(prefix) {
    var rand = Math.random().toString(36).slice(2, 10);
    return 'evt_' + String(prefix || 'meta').toLowerCase() + '_' + Date.now() + '_' + rand;
  }

  function getCookie(name) {
    var match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : '';
  }

  function getFbcValue() {
    var cookieFbc = getCookie('_fbc');
    if (cookieFbc) return cookieFbc;
    try {
      var fbclid = new URLSearchParams(window.location.search).get('fbclid');
      if (fbclid) {
        return 'fb.1.' + Date.now() + '.' + fbclid;
      }
    } catch (e) { }
    return '';
  }

  function sendToServerCapi(eventName, eventId, customData) {
    try {
      var payload = {
        eventName: eventName,
        eventId: eventId,
        eventSourceUrl: window.location.href,
        customData: customData || {},
        fbp: getCookie('_fbp') || undefined,
        fbc: getFbcValue() || undefined
      };
      fetch(resolveApiBase() + '/api/meta-capi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () { });
    } catch (e) { }
  }

  function fireBrowserAndServer(eventName, eventId, customData) {
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, customData || {}, { eventID: eventId });
    }
    sendToServerCapi(eventName, eventId, customData);
    return eventId;
  }

  function initAndTrackPageView() {
    if (pageViewFired) return null;
    pageViewFired = true;

    if (typeof window.fbq === 'function' && !window.__cbMetaPixelInited) {
      window.__cbMetaPixelInited = true;
      window.fbq('init', PIXEL_ID);
    }

    var eventId = generateEventId('pageview');
    return fireBrowserAndServer('PageView', eventId, {});
  }

  function trackViewContent(product) {
    if (!product || !product.id) return null;
    if (lastViewedProductId === product.id) return null;
    lastViewedProductId = product.id;

    var activeColor = product.colors
      ? product.colors.find(function (c) { return c.id === (product.selectedColor || product.colors[0].id); })
      : null;

    var customData = {
      content_ids: [String(product.id)],
      content_name: activeColor ? (product.name + ' (' + activeColor.name + ')') : product.name,
      content_type: 'product',
      content_category: product.category || 'sarees',
      value: Number(product.price) || 0,
      currency: 'INR'
    };

    return fireBrowserAndServer('ViewContent', generateEventId('viewcontent_' + product.id), customData);
  }

  function resetViewContentGuard() {
    lastViewedProductId = null;
  }

  function trackAddToCart(product, quantity) {
    if (!product || !product.id) return null;
    var qty = Math.max(1, parseInt(quantity, 10) || 1);
    var unitPrice = Number(product.price) || 0;
    var activeColor = product.colors
      ? product.colors.find(function (c) { return c.id === (product.selectedColor || product.colors[0].id); })
      : null;

    var customData = {
      content_ids: [String(product.id)],
      content_name: activeColor ? (product.name + ' (' + activeColor.name + ')') : product.name,
      content_type: 'product',
      content_category: product.category || 'sarees',
      value: unitPrice * qty,
      currency: 'INR',
      quantity: qty,
      contents: [
        {
          id: String(product.id),
          quantity: qty,
          item_price: unitPrice
        }
      ]
    };

    return fireBrowserAndServer('AddToCart', generateEventId('addtocart_' + product.id), customData);
  }

  function trackInitiateCheckout(items, overrideTotal) {
    if (!Array.isArray(items) || items.length === 0) return null;
    var contentIds = [];
    var contents = [];
    var numItems = 0;
    var computedValue = 0;

    items.forEach(function (item) {
      var idStr = String(item.id || 'saree');
      var qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      var price = Number(item.price) || 0;
      contentIds.push(idStr);
      contents.push({ id: idStr, quantity: qty, item_price: price });
      numItems += qty;
      computedValue += price * qty;
    });

    var customData = {
      content_ids: contentIds,
      contents: contents,
      content_type: 'product',
      num_items: numItems,
      value: typeof overrideTotal === 'number' && !isNaN(overrideTotal) ? overrideTotal : computedValue,
      currency: 'INR'
    };

    return fireBrowserAndServer('InitiateCheckout', generateEventId('checkout'), customData);
  }

  function hasTrackedPurchase(orderId) {
    if (trackedPurchasesMem[orderId]) return true;
    try {
      var raw = localStorage.getItem(PURCHASE_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) && parsed.indexOf(orderId) !== -1;
    } catch (e) {
      return false;
    }
  }

  function markPurchaseTracked(orderId) {
    trackedPurchasesMem[orderId] = true;
    try {
      var raw = localStorage.getItem(PURCHASE_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) parsed = [];
      if (parsed.indexOf(orderId) === -1) {
        parsed.push(orderId);
        if (parsed.length > 50) parsed = parsed.slice(-50);
        localStorage.setItem(PURCHASE_STORAGE_KEY, JSON.stringify(parsed));
      }
    } catch (e) { }
  }

  /**
   * Fires browser Purchase ONLY for backend-verified PAID Cashfree orders,
   * using deterministic eventID = 'purchase_<orderId>' to deduplicate against
   * the server-side CAPI Purchase sent by verifyAndNotifyCashfreeOrder.
   */
  function trackVerifiedPurchase(orderResult) {
    if (!orderResult || orderResult.verifiedPaid !== true || !orderResult.orderId) {
      return null;
    }
    var orderId = String(orderResult.orderId).trim();
    if (!orderId || hasTrackedPurchase(orderId)) {
      return null;
    }

    var orderObj = orderResult.order || {};
    var items = Array.isArray(orderObj.items) && orderObj.items.length
      ? orderObj.items
      : (Array.isArray(orderResult.items) ? orderResult.items : []);

    var contentIds = [];
    var contents = [];
    var numItems = 0;

    items.forEach(function (item) {
      var idStr = String(item.id || 'saree');
      var qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      var price = Number(item.price) || 0;
      contentIds.push(idStr);
      contents.push({ id: idStr, quantity: qty, item_price: price });
      numItems += qty;
    });

    var finalValue = Number(orderResult.amount || orderObj.amount || 0);
    var eventId = 'purchase_' + orderId;

    var customData = {
      currency: 'INR',
      value: finalValue,
      order_id: orderId,
      content_type: 'product',
      content_ids: contentIds.length ? contentIds : ['saree'],
      contents: contents,
      num_items: numItems || 1
    };

    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Purchase', customData, { eventID: eventId });
    }
    markPurchaseTracked(orderId);
    return eventId;
  }

  window.CBMetaTracker = {
    PIXEL_ID: PIXEL_ID,
    initAndTrackPageView: initAndTrackPageView,
    trackViewContent: trackViewContent,
    resetViewContentGuard: resetViewContentGuard,
    trackAddToCart: trackAddToCart,
    trackInitiateCheckout: trackInitiateCheckout,
    trackVerifiedPurchase: trackVerifiedPurchase
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAndTrackPageView);
  } else {
    initAndTrackPageView();
  }
})(window, document);
