/* Background service worker: opens the coupons page, starts the content
 * script, and handles "check for update" / "update now". */
importScripts('common.js');

function waitForLoad(tabId) {
  return new Promise(resolve => {
    chrome.tabs.get(tabId, t => {
      if (t && t.status === 'complete') return resolve();
      const fn = (id, info) => {
        if (id === tabId && info.status === 'complete') {
          chrome.tabs.onUpdated.removeListener(fn);
          resolve();
        }
      };
      chrome.tabs.onUpdated.addListener(fn);
    });
  });
}

async function couponTab() {
  const tabs = await chrome.tabs.query({ url: 'https://www.smithsfoodanddrug.com/savings/cl/coupons*' });
  let tab = tabs[0];
  if (tab) {
    await chrome.tabs.update(tab.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
  } else {
    tab = await chrome.tabs.create({ url: SCC.COUPONS_URL, active: true });
  }
  await waitForLoad(tab.id);
  // let the page's own scripts render the coupon list
  await new Promise(r => setTimeout(r, 3000));
  return tab;
}

async function ensureContentScript(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { cmd: 'ping' });
  } catch (_) {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['common.js', 'content.js'] });
  }
}

async function runOnPage(clip) {
  await chrome.storage.local.set({ progress: 'Opening the Digital Coupons page…' });
  const tab = await couponTab();
  await ensureContentScript(tab.id);
  return chrome.tabs.sendMessage(tab.id, { cmd: 'run', clip });
}

async function checkUpdate() {
  const s = await SCC.getSettings();
  const base = s.updateBase.endsWith('/') ? s.updateBase : s.updateBase + '/';
  const res = await fetch(base + 'version.json?t=' + Date.now(), { cache: 'no-store' });
  if (!res.ok) throw new Error('Update server answered ' + res.status);
  const info = await res.json();
  const current = chrome.runtime.getManifest().version;
  const result = {
    current,
    latest: info.version,
    available: SCC.compareVersions(info.version, current) > 0,
    zipUrl: new URL(info.zip || 'Smiths_Coupon_Clipper.zip', base).href,
    notes: info.notes || ''
  };
  await chrome.storage.local.set({ updateInfo: Object.assign({ checkedAt: Date.now() }, result) });
  return result;
}

async function doUpdate() {
  const info = await checkUpdate();
  try {
    const reply = await chrome.runtime.sendNativeMessage(SCC.NATIVE_HOST, {
      action: 'update', url: info.zipUrl, version: info.latest
    });
    if (!reply || !reply.ok) throw new Error((reply && reply.error) || 'Updater gave no answer');
    await chrome.storage.local.set({ updateInfo: { updatedTo: reply.version, at: Date.now() } });
    // files on disk were replaced; reload the extension from disk
    setTimeout(() => chrome.runtime.reload(), 500);
    return { ok: true, version: reply.version };
  } catch (e) {
    // Updater helper not installed (or failed): fall back to downloading the zip.
    await chrome.downloads.download({ url: info.zipUrl, filename: 'Smiths_Coupon_Clipper.zip', conflictAction: 'overwrite' });
    return { ok: false, downloaded: true, error: e.message || String(e) };
  }
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const handlers = {
    run: () => runOnPage(true),
    scan: () => runOnPage(false),
    checkUpdate,
    doUpdate
  };
  const h = handlers[msg && msg.cmd];
  // only the extension's own pages (popup/options) may use these
  if (!h || !(sender.url || '').startsWith('chrome-extension://' + chrome.runtime.id + '/')) return;
  h().then(reply, e => reply({ ok: false, error: e.message || String(e) }));
  return true;
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.remove('updateInfo');
});
