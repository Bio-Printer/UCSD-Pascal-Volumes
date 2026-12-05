const $ = id => document.getElementById(id);
$('version').textContent = 'Version ' + chrome.runtime.getManifest().version;

function send(cmd) {
  return new Promise(resolve => chrome.runtime.sendMessage({ cmd }, r => resolve(r || { ok: false, error: chrome.runtime.lastError && chrome.runtime.lastError.message })));
}

function render(data) {
  const run = data.lastRun;
  $('progress').textContent = data.progress || '—';
  const ul = $('summary');
  ul.textContent = '';
  if (run) {
    const items = run.error ? [run.error] : [
      `${run.found} coupons found`,
      `${run.excluded} skipped (not grocery)`,
      `${run.alreadyClipped} already clipped`,
      `${run.clippedNow} clipped this run` + (run.failed ? ` (${run.failed} failed)` : ''),
      run.limitHit ? 'Stopped: coupon limit reached' : null,
      `${run.duplicateGroups} item(s) with more than one coupon`,
      'At ' + new Date(run.at).toLocaleString()
    ].filter(Boolean);
    items.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
  }
  const box = $('dups');
  box.textContent = '';
  (data.duplicates || []).forEach((g, i) => {
    const d = document.createElement('div');
    d.className = 'dup';
    const active = g.members.filter(m => m.state === 'clipped').map(m => m.text);
    d.textContent = `⚠ Item ${i + 1}: ${g.members.length} coupons — active: ` + (active.length ? active.join(' | ') : 'none yet');
    box.appendChild(d);
  });
  const u = data.updateInfo;
  if (u && u.latest) {
    $('updStatus').textContent = u.available
      ? `Version ${u.latest} is available (you have ${u.current}).`
      : `You have the latest version (${u.current}).`;
    $('update').hidden = !u.available;
  } else if (u && u.updatedTo) {
    $('updStatus').textContent = `Updated to ${u.updatedTo}.`;
  }
}

function refresh() {
  chrome.storage.local.get(['lastRun', 'duplicates', 'progress', 'updateInfo'], render);
}
chrome.storage.onChanged.addListener(refresh);
refresh();

$('run').onclick = () => { send('run'); };
$('scan').onclick = () => { send('scan'); };
$('options').onclick = e => { e.preventDefault(); chrome.runtime.openOptionsPage(); };

$('check').onclick = async () => {
  $('updStatus').textContent = 'Checking…';
  const r = await send('checkUpdate');
  if (r && r.error) { $('updStatus').innerHTML = ''; $('updStatus').append(Object.assign(document.createElement('span'), { className: 'err', textContent: 'Check failed: ' + r.error })); }
};

$('update').onclick = async () => {
  $('update').disabled = true;
  $('updStatus').textContent = 'Downloading and installing… the extension will reload.';
  const r = await send('doUpdate');
  if (r && !r.ok) {
    $('update').disabled = false;
    $('updStatus').textContent = r.downloaded
      ? 'The automatic updater is not installed (run install.cmd once). The new zip was downloaded instead: extract it to C:\\ and click Reload on chrome://extensions.'
      : 'Update failed: ' + r.error;
  }
};
