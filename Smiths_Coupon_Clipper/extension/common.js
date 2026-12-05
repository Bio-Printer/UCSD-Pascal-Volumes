/* Shared constants and settings helpers.
 * Loaded by the content script, the popup, the options page and the
 * background service worker (via importScripts). */
var SCC = (typeof SCC !== 'undefined') ? SCC : (function () {
  const COUPONS_URL = 'https://www.smithsfoodanddrug.com/savings/cl/coupons/';
  const NATIVE_HOST = 'com.smiths_coupon_clipper.updater';

  // Where "Check for update" looks. version.json and the zip are rebuilt
  // and committed with every release.
  const DEFAULT_UPDATE_BASE =
    'https://raw.githubusercontent.com/bio-printer/ucsd-pascal-volumes/claude/sleepy-euler-oiqrua/Smiths_Coupon_Clipper/dist/';

  // A coupon whose text contains one of these words/phrases is treated as
  // NOT a grocery coupon and is skipped. Edit on the Options page.
  const DEFAULT_EXCLUDE = [
    'fuel', 'gift card', 'pharmacy', 'prescription', 'rx ',
    'vitamin', 'supplement', 'cosmetic', 'makeup', 'mascara', 'lipstick',
    'nail polish', 'hair color', 'shampoo', 'conditioner', 'deodorant',
    'antiperspirant', 'toothpaste', 'toothbrush', 'mouthwash', 'razor',
    'shave', 'lotion', 'sunscreen', 'allergy', 'cold & flu', 'pain relief',
    'ibuprofen', 'acetaminophen', 'antacid', 'contact lens', 'greeting card',
    'electronics', 'batteries', 'light bulb', 'motor oil', 'apparel', 'toy'
  ];

  const DEFAULT_SETTINGS = {
    groceryOnly: true,
    excludeKeywords: DEFAULT_EXCLUDE,
    similarity: 0.6,        // 0..1 — how alike two coupons must be to count as "same item"
    clickDelayMs: 700,      // pause between clips, keeps the site happy
    maxClips: 250,          // Kroger-family stores cap clipped coupons per card
    updateBase: DEFAULT_UPDATE_BASE
  };

  function getSettings() {
    return new Promise(resolve => {
      chrome.storage.sync.get(DEFAULT_SETTINGS, s => resolve(Object.assign({}, DEFAULT_SETTINGS, s)));
    });
  }

  function compareVersions(a, b) {
    const pa = String(a).split('.').map(n => parseInt(n, 10) || 0);
    const pb = String(b).split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d) return d > 0 ? 1 : -1;
    }
    return 0;
  }

  return { COUPONS_URL, NATIVE_HOST, DEFAULT_UPDATE_BASE, DEFAULT_EXCLUDE, DEFAULT_SETTINGS, getSettings, compareVersions };
})();
