/* Runs on www.smithsfoodanddrug.com. Finds every coupon card on the
 * Digital Coupons page, clips the grocery ones, and flags items that have
 * more than one coupon so the user can pick which one stays clipped. */
(function () {
  if (window.__sccLoaded) return;
  window.__sccLoaded = true;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let running = false;
  let coupons = [];   // [{id, card, text, exp, savings, state, excluded, groupId}]
  let groups = [];    // [{id, members:[couponId], choice}]
  let settings = null;
  let host = null;    // overlay host element

  // ---------- page inspection ----------

  function visible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function buttonState(b) {
    const t = (b.innerText || b.textContent || '').trim().toLowerCase();
    const a = (b.getAttribute('aria-label') || '').trim().toLowerCase();
    if (/^(unclip|clipped|remove)\b/.test(t) || /^(unclip|remove)\b/.test(a)) return 'clipped';
    if (/^clip(\s+coupon)?!?$/.test(t) || /^clip\b/.test(a)) return 'clip';
    return null;
  }

  function couponButtons() {
    const out = [];
    document.querySelectorAll('button, [role="button"]').forEach(b => {
      if (host && host.contains(b)) return;
      if (b.closest('[role="dialog"], [aria-modal="true"]')) return;
      const st = buttonState(b);
      if (st && visible(b)) out.push(b);
    });
    return out;
  }

  // The card is the largest ancestor that still holds only one coupon button.
  function cardFor(btn) {
    let el = btn;
    while (el.parentElement && el.parentElement !== document.body) {
      const p = el.parentElement;
      if (p.querySelectorAll('[data-scc-btn]').length > 1) break;
      el = p;
    }
    return el;
  }

  const SKIP_LINE = /^(clip|clip coupon|unclip|clipped|see details|details|view details|add to list|sign in to clip|\+|-)$/i;

  function cardText(card) {
    const lines = (card.innerText || '').split('\n').map(s => s.trim()).filter(Boolean);
    let exp = '';
    const keep = [];
    for (const l of lines) {
      if (SKIP_LINE.test(l)) continue;
      if (/^(exp|expires|valid)/i.test(l)) { exp = exp || l.replace(/(see |view )?details/ig, '').trim(); continue; }
      keep.push(l);
    }
    return { text: keep.join(' • '), exp };
  }

  function savingsValue(text) {
    let best = 0;
    (text.match(/\$\s?\d+(?:\.\d{1,2})?/g) || []).forEach(m => {
      best = Math.max(best, parseFloat(m.replace(/[$\s]/g, '')));
    });
    (text.match(/(\d+)\s?¢/g) || []).forEach(m => { best = Math.max(best, parseInt(m, 10) / 100); });
    return best;
  }

  function signedOut() {
    const t = (document.body.innerText || '').toLowerCase();
    return /sign in to clip|sign in to (see|view) (your )?coupons/.test(t);
  }

  async function loadAll(progress) {
    let stable = 0, last = -1;
    for (let i = 0; i < 120 && stable < 3; i++) {
      const more = Array.from(document.querySelectorAll('button, a')).find(b =>
        visible(b) && /^(load|show|view|see)\s+more(\s+coupons)?$/i.test((b.innerText || '').trim()));
      if (more) { more.click(); }
      window.scrollTo(0, document.documentElement.scrollHeight);
      await sleep(1200);
      const n = couponButtons().length;
      progress(`Loading coupons… ${n} found`);
      if (n === last && !more) stable++; else stable = 0;
      last = n;
    }
    window.scrollTo(0, 0);
  }

  // ---------- duplicate detection ----------

  const STOP = new Set(('save off on any one two three four five six when you buy get free with purchase of the and or for ' +
    'select selected varieties variety items item oz lb lbs ct pk pack count fl size sizes limit per transaction offer ' +
    'coupon digital deal deals each excludes exclude excluding only at your mix match reg price final cost new up to ' +
    'smith smiths smith\'s kroger brand min minimum multiple must more than less exp expires valid thru through').split(' '));

  function tokens(text) {
    return new Set(text.toLowerCase()
      .replace(/[®™©]/g, '')
      .replace(/\$?\d+(\.\d+)?\s?(%|¢)?/g, ' ')
      .replace(/[^a-z\s'-]/g, ' ')
      .split(/\s+/)
      .map(w => w.replace(/^['-]+|['-]+$/g, ''))
      .filter(w => w.length > 2 && !STOP.has(w)));
  }

  function jaccard(a, b) {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    a.forEach(x => { if (b.has(x)) inter++; });
    return inter / (a.size + b.size - inter);
  }

  function findGroups(list, threshold) {
    const parent = list.map((_, i) => i);
    const find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    const toks = list.map(c => tokens(c.text));
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++)
        if (jaccard(toks[i], toks[j]) >= threshold) parent[find(i)] = find(j);
    const map = new Map();
    list.forEach((c, i) => {
      const r = find(i);
      if (!map.has(r)) map.set(r, []);
      map.get(r).push(c);
    });
    const out = [];
    map.forEach(members => {
      if (members.length < 2) return;
      const gid = 'g' + out.length;
      members.forEach(m => { m.groupId = gid; });
      // default pick: the coupon already clipped, else the biggest saving
      const clipped = members.find(m => m.state === 'clipped');
      const best = members.slice().sort((x, y) => y.savings - x.savings)[0];
      out.push({ id: gid, members: members.map(m => m.id), choice: (clipped || best).id });
    });
    return out;
  }

  // ---------- clipping ----------

  function currentButton(c) {
    if (c.card.isConnected) {
      const b = Array.from(c.card.querySelectorAll('button, [role="button"]')).find(x => buttonState(x));
      if (b) return b;
    }
    return null;
  }

  function limitReached() {
    const d = document.querySelector('[role="dialog"], [aria-modal="true"], [role="alert"]');
    return !!(d && /limit|maximum|max(imum)? number/i.test(d.innerText || ''));
  }

  async function setClipped(c, want) {
    const b = currentButton(c);
    if (!b) return false;
    if (buttonState(b) === (want ? 'clipped' : 'clip')) { c.state = want ? 'clipped' : 'clip'; return true; }
    b.click();
    for (let i = 0; i < 20; i++) {
      await sleep(250);
      const nb = currentButton(c);
      if (nb && buttonState(nb) === (want ? 'clipped' : 'clip')) { c.state = want ? 'clipped' : 'clip'; return true; }
    }
    return false;
  }

  // ---------- run ----------

  async function publish(summary) {
    await chrome.storage.local.set({
      lastRun: Object.assign({ at: Date.now(), url: location.href }, summary),
      duplicates: groups.map(g => ({
        id: g.id,
        choice: g.choice,
        members: g.members.map(id => {
          const c = coupons[id];
          return { id, text: c.text, exp: c.exp, savings: c.savings, state: c.state };
        })
      }))
    });
  }

  async function run(opts) {
    if (running) return { ok: false, error: 'Already running on this page.' };
    running = true;
    settings = await SCC.getSettings();
    showOverlay();
    const progress = msg => { setStatus(msg); chrome.storage.local.set({ progress: msg }); };
    try {
      progress('Loading every coupon on the page…');
      await loadAll(progress);

      document.querySelectorAll('[data-scc-btn]').forEach(b => b.removeAttribute('data-scc-btn'));
      const btns = couponButtons();
      btns.forEach(b => b.setAttribute('data-scc-btn', '1'));
      if (!btns.length) {
        const err = signedOut()
          ? 'You appear to be signed out. Sign in to smithsfoodanddrug.com, then run again.'
          : 'No coupons with a Clip button were found on this page.';
        progress(err);
        await publish({ found: 0, error: err });
        return { ok: false, error: err };
      }

      const ex = (settings.excludeKeywords || []).map(k => String(k).trim().toLowerCase()).filter(Boolean)
        .map(k => new RegExp('(^|[^a-z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])', 'i'));
      coupons = btns.map((b, id) => {
        const card = cardFor(b);
        const { text, exp } = cardText(card);
        const excluded = settings.groceryOnly && ex.some(re => re.test(text));
        return { id, card, text, exp, savings: savingsValue(text), state: buttonState(b), excluded, groupId: null };
      });
      const eligible = coupons.filter(c => !c.excluded);
      groups = findGroups(eligible, Number(settings.similarity) || 0.6);

      const summary = {
        found: coupons.length,
        excluded: coupons.length - eligible.length,
        alreadyClipped: eligible.filter(c => c.state === 'clipped').length,
        clippedNow: 0, failed: 0, duplicateGroups: groups.length, limitHit: false
      };

      if (opts.clip) {
        const todo = eligible.filter(c => !c.groupId && c.state === 'clip');
        let total = coupons.filter(c => c.state === 'clipped').length;
        for (let i = 0; i < todo.length; i++) {
          if (total >= settings.maxClips) { summary.limitHit = true; break; }
          progress(`Clipping ${i + 1} of ${todo.length}…`);
          todo[i].card.scrollIntoView({ block: 'center' });
          if (await setClipped(todo[i], true)) { summary.clippedNow++; total++; mark(todo[i], 'ok'); }
          else summary.failed++;
          if (limitReached()) { summary.limitHit = true; break; }
          await sleep(settings.clickDelayMs);
        }
      }

      eligible.filter(c => c.groupId).forEach(c => mark(c, 'dup'));
      await publish(summary);
      progress(summaryText(summary));
      renderGroups();
      return Object.assign({ ok: true }, summary);
    } catch (e) {
      progress('Error: ' + e.message);
      return { ok: false, error: e.message };
    } finally {
      running = false;
    }
  }

  function summaryText(s) {
    let t = `${s.found} coupons found · ${s.excluded} skipped (not grocery) · ` +
      `${s.alreadyClipped} already clipped · ${s.clippedNow} clipped now`;
    if (s.failed) t += ` · ${s.failed} failed`;
    if (s.limitHit) t += ' · STOPPED: coupon limit reached';
    t += s.duplicateGroups ? ` · ${s.duplicateGroups} item(s) need your pick below` : ' · no duplicates';
    return t;
  }

  async function applyChoices() {
    let changed = 0;
    for (const g of groups) {
      const chosen = coupons[g.choice];
      if (!chosen) continue;
      for (const id of g.members) {
        const c = coupons[id];
        if (c !== chosen && c.state === 'clipped') { c.card.scrollIntoView({ block: 'center' }); if (await setClipped(c, false)) changed++; await sleep(settings.clickDelayMs); }
      }
      if (chosen.state !== 'clipped') { chosen.card.scrollIntoView({ block: 'center' }); if (await setClipped(chosen, true)) changed++; await sleep(settings.clickDelayMs); }
      mark(chosen, 'ok');
    }
    await publish({ ...(await chrome.storage.local.get('lastRun')).lastRun });
    renderGroups();
    setStatus(`Applied your picks (${changed} change${changed === 1 ? '' : 's'}).`);
  }

  // ---------- overlay ----------

  function mark(c, kind) {
    c.card.style.outline = kind === 'dup' ? '3px solid #f59e0b' : '3px solid #16a34a';
    c.card.style.outlineOffset = '2px';
  }

  function showOverlay() {
    if (host && host.isConnected) { host.style.display = ''; return; }
    host = document.createElement('div');
    host.id = 'scc-overlay-host';
    host.style.cssText = 'position:fixed;top:80px;right:16px;z-index:2147483647;';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        .panel{width:380px;max-height:75vh;display:flex;flex-direction:column;background:#fff;color:#1f2937;
          font:13px/1.4 system-ui,Segoe UI,Arial,sans-serif;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.25);overflow:hidden}
        header{background:#c8102e;color:#fff;padding:8px 12px;display:flex;align-items:center;gap:8px}
        header b{flex:1}
        header button{background:transparent;border:0;color:#fff;font-size:16px;cursor:pointer}
        #status{padding:8px 12px;border-bottom:1px solid #e5e7eb}
        #groups{overflow:auto;padding:4px 12px}
        .g{border:1px solid #fcd34d;background:#fffbeb;border-radius:8px;padding:6px 8px;margin:8px 0}
        .g h4{margin:0 0 4px;font-size:12px;color:#92400e}
        label{display:flex;gap:6px;align-items:flex-start;padding:3px 0;cursor:pointer}
        .tag{font-size:11px;color:#16a34a;white-space:nowrap}
        .show{font-size:11px;color:#2563eb;cursor:pointer;margin-left:auto;white-space:nowrap}
        footer{padding:8px 12px;border-top:1px solid #e5e7eb;display:none}
        footer button{width:100%;padding:8px;border:0;border-radius:6px;background:#c8102e;color:#fff;font-weight:600;cursor:pointer}
      </style>
      <div class="panel">
        <header><b>Smith's Coupon Clipper</b><span id="ver"></span><button id="close" title="Hide">✕</button></header>
        <div id="status">Starting…</div>
        <div id="groups"></div>
        <footer id="foot"><button id="apply">Make my picks the active coupons</button></footer>
      </div>`;
    root.getElementById('ver').textContent = 'v' + chrome.runtime.getManifest().version;
    root.getElementById('close').onclick = () => { host.style.display = 'none'; };
    root.getElementById('apply').onclick = () => applyChoices();
    document.documentElement.appendChild(host);
  }

  function setStatus(msg) {
    if (host) host.shadowRoot.getElementById('status').textContent = msg;
  }

  function renderGroups() {
    const root = host.shadowRoot;
    const box = root.getElementById('groups');
    box.textContent = '';
    root.getElementById('foot').style.display = groups.length ? 'block' : 'none';
    groups.forEach((g, gi) => {
      const div = document.createElement('div');
      div.className = 'g';
      const h = document.createElement('h4');
      h.textContent = `⚠ Item ${gi + 1}: ${g.members.length} coupons — pick one`;
      div.appendChild(h);
      g.members.forEach(id => {
        const c = coupons[id];
        const lab = document.createElement('label');
        const r = document.createElement('input');
        r.type = 'radio'; r.name = g.id; r.checked = g.choice === id;
        r.onchange = () => { g.choice = id; };
        const span = document.createElement('span');
        span.textContent = c.text + (c.exp ? ` (${c.exp})` : '');
        lab.append(r, span);
        if (c.state === 'clipped') { const t = document.createElement('span'); t.className = 'tag'; t.textContent = '✓ clipped'; lab.appendChild(t); }
        const s = document.createElement('span');
        s.className = 'show'; s.textContent = 'show';
        s.onclick = e => { e.preventDefault(); c.card.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
        lab.appendChild(s);
        div.appendChild(lab);
      });
      box.appendChild(div);
    });
  }

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg && msg.cmd === 'run') {
      run({ clip: !!msg.clip }).then(reply);
      return true;
    }
    if (msg && msg.cmd === 'ping') { reply({ ok: true, running }); }
  });
})();
