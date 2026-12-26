'use strict';

const el = id => document.getElementById(id);
const storageKey = 'id-bpjs-net.language';
const stateKey = 'id-bpjs-net.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  grossMonthly: 15000000,
  jkkTier: 1,
  jpMode: '2025',
  extraDependents: 0,
  period: 'monthly'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatRp(amount, lang = currentLang()) {
  const n = Math.round(Number(amount) || 0);
  const abs = Math.abs(n).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');
  return (n < 0 ? '−' : '') + 'Rp ' + abs;
}

function formatPct(pct, lang = currentLang()) {
  const s = pct.toFixed(2);
  return lang === 'id' ? s.replace('.', ',') : s;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.docTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'id-bpjs-net', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  // Per R053, personal/family calculators keep #share inside the Help dialog.
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function renderBar(result) {
  const svg = el('splitSvg');
  if (!svg) return;
  const W = 600;
  const H = 22;
  const { netPay, empTotal, erTotal, employerTotalCost } = result.display;
  if (employerTotalCost <= 0) {
    svg.replaceChildren(svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: '#ebe8dd' }));
    return;
  }
  const wNet = (netPay / employerTotalCost) * W;
  const wEmp = (empTotal / employerTotalCost) * W;
  const wEr = Math.max(0, W - wNet - wEmp);
  svg.replaceChildren(
    svgEl('rect', { x: 0, y: 0, width: wNet, height: H, fill: '#1f5c4d' }),
    svgEl('rect', { x: wNet, y: 0, width: wEmp, height: H, fill: '#a8561e' }),
    svgEl('rect', { x: wNet + wEmp, y: 0, width: wEr, height: H, fill: '#385b70' })
  );
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculateBpjs(state);
  state = res.config;

  // Cap status pill
  const pill = el('capPill');
  const capLabels = {
    bothCapped: t.capBoth,
    jpCapped: t.capJp,
    kesOnly: t.capKes,
    jpExempt: t.capExempt,
    uncapped: t.capUncapped
  };
  pill.dataset.status = res.capStatus;
  pill.textContent = capLabels[res.capStatus];

  // Hero metrics
  el('netPayValue').textContent = formatRp(res.display.netPay, code);
  el('empTotalVal').textContent = `−${formatRp(res.display.empTotal, code)} (${formatPct(res.empPctOfGross, code)}%)`;
  el('erTotalVal').textContent = `+${formatRp(res.display.erTotal, code)} (${formatPct(res.erPctOfGross, code)}%)`;
  el('totalCostVal').textContent = formatRp(res.display.employerTotalCost, code);

  el('splitPeriodTag').textContent = state.period === 'annual' ? t.periodAnnual : t.periodMonthly;

  renderBar(res);

  // Active button states
  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.period === state.period));
  }
  for (const btn of document.querySelectorAll('[data-salary]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.salary) === state.grossMonthly));
  }
  for (const btn of document.querySelectorAll('[data-jkk]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.jkk) === state.jkkTier));
  }
  for (const btn of document.querySelectorAll('[data-jp-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.jpMode === state.jpMode));
  }

  // Salary controls sync
  const salInput = el('salary');
  if (document.activeElement !== salInput) salInput.value = String(state.grossMonthly);
  el('salaryRange').value = String(Math.min(50000000, Math.max(3000000, state.grossMonthly)));

  // Extra dependents stepper in Help
  el('extraFamVal').textContent = t.extraFamUnit.replace('{n}', String(state.extraDependents));

  // Breakdown rows
  const { kes, jht, jp, jkk, jkm } = res.rows;
  el('kesCapBadge').hidden = !kes.capped;
  el('jpCapBadge').hidden = !jp.capped;

  el('jpMeta').textContent = state.jpMode === 'exempt'
    ? t.rowJpMetaExempt
    : state.jpMode === '2024'
      ? t.rowJpMeta2024
      : t.rowJpMeta;

  el('empKesVal').textContent = formatRp(kes.emp, code);
  el('erKesVal').textContent = formatRp(kes.er, code);
  el('totKesVal').textContent = formatRp(kes.total, code);

  el('empJhtVal').textContent = formatRp(jht.emp, code);
  el('erJhtVal').textContent = formatRp(jht.er, code);
  el('totJhtVal').textContent = formatRp(jht.total, code);

  el('empJpVal').textContent = formatRp(jp.emp, code);
  el('erJpVal').textContent = formatRp(jp.er, code);
  el('totJpVal').textContent = formatRp(jp.total, code);

  el('empJkkVal').textContent = formatRp(jkk.emp, code);
  el('erJkkVal').textContent = formatRp(jkk.er, code);
  el('totJkkVal').textContent = formatRp(jkk.total, code);

  el('empJkmVal').textContent = formatRp(jkm.emp, code);
  el('erJkmVal').textContent = formatRp(jkm.er, code);
  el('totJkmVal').textContent = formatRp(jkm.total, code);

  el('empSumVal').textContent = formatRp(res.display.empTotal, code);
  el('erSumVal').textContent = formatRp(res.display.erTotal, code);
  el('totSumVal').textContent = formatRp(res.display.bpjsCombined, code);
}

// Event bindings
for (const btn of document.querySelectorAll('[data-period]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, period: btn.dataset.period });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-salary]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, grossMonthly: Number(btn.dataset.salary) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-jkk]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, jkkTier: Number(btn.dataset.jkk) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-jp-mode]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, jpMode: btn.dataset.jpMode });
    saveState();
    render();
  };
}

function updateSalary(next) {
  state = normalizeConfig({ ...state, grossMonthly: next });
  saveState();
  render();
}

el('salaryDown').onclick = () => updateSalary(Math.max(0, state.grossMonthly - 500000));
el('salaryUp').onclick = () => updateSalary(state.grossMonthly + 500000);
el('salary').oninput = () => {
  const v = Number(el('salary').value);
  if (Number.isFinite(v) && v >= 0) updateSalary(v);
};
el('salary').onblur = () => { el('salary').value = String(state.grossMonthly); };
el('salaryRange').oninput = () => updateSalary(Number(el('salaryRange').value));

el('extraFamDown').onclick = () => {
  state = normalizeConfig({ ...state, extraDependents: state.extraDependents - 1 });
  saveState();
  render();
};
el('extraFamUp').onclick = () => {
  state = normalizeConfig({ ...state, extraDependents: state.extraDependents + 1 });
  saveState();
  render();
};

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = calculateBpjs(state);
  const text = t.summaryTemplate
    .replace('{period}', state.period === 'annual' ? t.periodAnnual : t.periodMonthly)
    .replace('{gross}', formatRp(res.display.gross, code))
    .replace('{net}', formatRp(res.display.netPay, code))
    .replace('{emp}', formatRp(res.display.empTotal, code))
    .replace('{empPct}', formatPct(res.empPctOfGross, code))
    .replace('{er}', formatRp(res.display.erTotal, code))
    .replace('{erPct}', formatPct(res.erPctOfGross, code))
    .replace('{cost}', formatRp(res.display.employerTotalCost, code))
    .replace('{kes}', formatRp(res.rows.kes.total, code))
    .replace('{jht}', formatRp(res.rows.jht.total, code))
    .replace('{jp}', formatRp(res.rows.jp.total, code))
    .replace('{tier}', String(state.jkkTier))
    .replace('{jkk}', formatRp(res.rows.jkk.total, code))
    .replace('{jkm}', formatRp(res.rows.jkm.total, code));
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
