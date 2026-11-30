/* Utilidades compartidas por index.html y setup.html */
const KEY = 'plan-relaves-v1';
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));

const U = {
  day(s) { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); },
  str(n) { return new Date(n * 864e5).toISOString().slice(0, 10); },
  today() {
    const q = new URLSearchParams(location.search).get('hoy'); // ?hoy=2027-02-15 para simular una fecha
    if (q && /^\d{4}-\d\d-\d\d$/.test(q)) return U.day(q);
    const t = new Date();
    return U.day(`${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`);
  },
  fmt(s) { if (!s) return '—'; const [y, m, d] = s.split('-').map(Number); return `${d} ${MES[m - 1]} ${y}`; },
  monthStart(n) { const d = new Date(n * 864e5); return U.day(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-01`); },
};

function validPlan(p) { return p && Array.isArray(p.modules) && Array.isArray(p.tasks); }

function ensureBaseline(p) {
  if (!Array.isArray(p.baseline) || !p.baseline.length) {
    p.baseline = p.tasks.map(t => ({ id: t.id, start: t.start, end: t.end, hours: t.hours }));
  }
  return p;
}

function savePlan(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch (e) { return false; } }
function factoryPlan() { return window.DEFAULT_PLAN ? clone(window.DEFAULT_PLAN) : { version: 1, title: '', modules: [], tasks: [], baseline: [] }; }

async function repoPlan() {
  for (const url of ['data/plan.json', 'plan.json']) { // acepta plan.json dentro de data/ o suelto en la raíz
    try {
      const r = await fetch(url, { cache: 'no-store' });
      if (r.ok) { const p = await r.json(); if (validPlan(p)) return p; }
    } catch (e) { /* file:// u offline */ }
  }
  return null;
}

async function loadPlan() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(KEY)); } catch (e) { p = null; }
  if (!validPlan(p)) p = (await repoPlan()) || factoryPlan();
  return ensureBaseline(p);
}

function downloadPlan(p) {
  const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'plan.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function readPlanFile(file, cb) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const p = JSON.parse(r.result);
      if (!validPlan(p)) throw new Error('formato');
      cb(ensureBaseline(p));
    } catch (e) { alert('El archivo no es un plan.json válido.'); }
  };
  r.readAsText(file);
}

function metrics(p) {
  const mods = p.modules.map(m => {
    const ts = p.tasks.filter(t => t.module === m.id);
    const H = ts.reduce((a, t) => a + (+t.hours || 0), 0);
    const D = ts.filter(t => t.done).reduce((a, t) => a + (+t.hours || 0), 0);
    const pct = H ? D / H : (ts.length ? ts.filter(t => t.done).length / ts.length : 0);
    const s = ts.length ? Math.min(...ts.map(t => U.day(t.start))) : null;
    const e = ts.length ? Math.max(...ts.map(t => U.day(t.end))) : null;
    const hito = ts.filter(t => t.milestone).sort((a, b) => U.day(b.end) - U.day(a.end))[0] || null;
    return { m, ts, H, D, pct, s, e, hito };
  });
  const H = mods.reduce((a, x) => a + x.H, 0);
  const D = mods.reduce((a, x) => a + x.D, 0);
  const pct = H ? D / H : 0;
  return { mods, H, D, pct };
}

/* Curvas S: cada tarea reparte sus horas de forma lineal entre inicio y fin */
function plannedCurve(list) {
  const arr = list.map(t => ({ s: U.day(t.start), e: U.day(t.end), h: +t.hours || 0 }));
  const tot = arr.reduce((a, t) => a + t.h, 0);
  return {
    tot,
    at(x) {
      let c = 0;
      for (const t of arr) c += t.h * Math.min(1, Math.max(0, (x - t.s + 1) / (t.e - t.s + 1)));
      return tot ? c / tot : 0;
    },
  };
}
function realCurve(tasks) {
  const tot = tasks.reduce((a, t) => a + (+t.hours || 0), 0);
  const ev = tasks.filter(t => t.done).map(t => ({ d: U.day(t.doneDate || t.end), h: +t.hours || 0 }));
  return { tot, at(x) { let c = 0; for (const e of ev) if (e.d <= x) c += e.h; return tot ? c / tot : 0; } };
}
