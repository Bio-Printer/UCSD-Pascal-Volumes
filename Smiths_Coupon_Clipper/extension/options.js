const $ = id => document.getElementById(id);
$('ver').textContent = 'v' + chrome.runtime.getManifest().version;

function fill(s) {
  $('groceryOnly').checked = !!s.groceryOnly;
  $('excludeKeywords').value = (s.excludeKeywords || []).join('\n');
  $('similarity').value = s.similarity;
  $('clickDelayMs').value = s.clickDelayMs;
  $('maxClips').value = s.maxClips;
  $('updateBase').value = s.updateBase;
}

SCC.getSettings().then(fill);

$('save').onclick = () => {
  const s = {
    groceryOnly: $('groceryOnly').checked,
    excludeKeywords: $('excludeKeywords').value.split('\n').map(x => x.trim().toLowerCase()).filter(Boolean),
    similarity: Math.min(0.9, Math.max(0.3, parseFloat($('similarity').value) || 0.6)),
    clickDelayMs: Math.max(200, parseInt($('clickDelayMs').value, 10) || 700),
    maxClips: Math.max(1, parseInt($('maxClips').value, 10) || 250),
    updateBase: $('updateBase').value.trim() || SCC.DEFAULT_UPDATE_BASE
  };
  chrome.storage.sync.set(s, () => { fill(s); $('saved').textContent = 'Saved.'; setTimeout(() => $('saved').textContent = '', 2000); });
};

$('reset').onclick = () => {
  chrome.storage.sync.clear(() => { fill(SCC.DEFAULT_SETTINGS); $('saved').textContent = 'Defaults restored.'; });
};
