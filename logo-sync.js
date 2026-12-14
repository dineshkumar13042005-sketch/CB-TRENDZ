/**
 * CB TRENDZ — Brand Logo & Favicon Synchronization
 * Persists user-uploaded logo across pages using localStorage
 * and falls back cleanly to images/cb-trendz-logo.png & images/favicon.png.
 */
(function () {
  var STORAGE_KEY = 'cbtrendz_custom_logo';
  var DEFAULT_LOGO = 'images/cb-trendz-logo.png';
  var DEFAULT_FAVICON = 'images/favicon.png';

  function updateFavicons(customHref) {
    var links = document.querySelectorAll('link[rel*="icon"]');
    links.forEach(function (link) {
      if (!link.dataset.defaultHref) {
        link.dataset.defaultHref = link.getAttribute('href') || DEFAULT_FAVICON;
      }
      link.setAttribute('href', customHref || link.dataset.defaultHref);
    });
  }

  function applyLogo(dataUrl) {
    var isCustom = Boolean(dataUrl);
    var src = isCustom ? dataUrl : DEFAULT_LOGO;

    document.querySelectorAll('.brand-logo-img, .footer-logo-img').forEach(function (img) {
      img.src = src;
    });

    updateFavicons(isCustom ? dataUrl : '');

    document.querySelectorAll('[data-logo-reset-trigger]').forEach(function (btn) {
      btn.hidden = !isCustom;
    });
  }

  function saveLogo(dataUrl) {
    localStorage.setItem(STORAGE_KEY, dataUrl);
    applyLogo(dataUrl);
  }

  function resetLogo() {
    localStorage.removeItem(STORAGE_KEY);
    applyLogo('');
  }

  function syncLogo() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      applyLogo(saved || '');
    } catch (err) {
      applyLogo('');
    }
  }

  window.CBLogoManager = {
    applyLogo: applyLogo,
    saveLogo: saveLogo,
    resetLogo: resetLogo,
    syncLogo: syncLogo,
    defaultLogo: DEFAULT_LOGO,
    defaultFavicon: DEFAULT_FAVICON
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncLogo);
  } else {
    syncLogo();
  }
})();
