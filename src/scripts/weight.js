import { METALS, SHAPES, weightKg, kgPerMetre } from '../lib/metals.js';

const $ = (id) => document.getElementById(id);
const num = (id) => parseFloat($(id)?.value);
const kg = (v) => (v >= 100 ? v.toFixed(1) : v.toFixed(3));
const inr = (v) => v.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
const put = (id, v, unit) => {
  const el = $(id);
  el.textContent = v;
  el.toggleAttribute('data-long', v.length > 8);
  if (unit) el.append(Object.assign(document.createElement('small'), { textContent: ` ${unit}` }));
};

const list = [];
let now = null;
const shapeId = () => document.querySelector('[name=shape]:checked').value;

function drawDims() {
  $('dims').replaceChildren(...SHAPES[shapeId()].dims.map(([k, label, def]) => {
    const w = document.createElement('div');
    w.className = 'fld';
    w.innerHTML = `<label for="dim-${k}">${label}, mm</label><input id="dim-${k}" type="number" inputmode="decimal" min="0" step="any" value="${def}">`;
    return w;
  }));
}

function run() {
  const id = shapeId(), shape = SHAPES[id];
  const metal = METALS.find((m) => m.id === $('metal').value);
  const v = Object.fromEntries(shape.dims.map(([k]) => [k, num(`dim-${k}`)]));
  const len = num('len'), rate = num('rate');
  const qty = Math.floor(num('qty'));
  const one = qty >= 1 ? weightKg(id, v, len, metal.density) : null;
  $('bad').hidden = one !== null;
  $('add').disabled = one === null;
  if (one === null) {
    now = null;
    ['o-one', 'o-all', 'o-m', 'o-cost'].forEach((x) => put(x, '—'));
    return;
  }
  const total = one * qty, cost = rate > 0 ? total * rate : null;
  now = { name: `${metal.name} ${shape.name.toLowerCase()} ${shape.dims.map(([k]) => v[k]).join(' × ')} × ${len} mm`, qty, total, cost };
  put('o-one', kg(one), 'kg');
  put('o-all', kg(total), 'kg');
  put('o-m', kg(kgPerMetre(id, v, metal.density)), 'kg');
  put('o-cost', cost === null ? '—' : `₹${inr(cost)}`);
}

function drawList() {
  $('list').hidden = !list.length;
  $('list').querySelector('tbody').replaceChildren(...list.map((r, i) => {
    const tr = document.createElement('tr');
    [r.name, r.qty, kg(r.total), r.cost === null ? '—' : inr(r.cost)].forEach((t) => tr.append(Object.assign(document.createElement('td'), { textContent: t })));
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'rm', textContent: '✕' });
    b.setAttribute('aria-label', `Remove ${r.name}`);
    b.onclick = () => { list.splice(i, 1); drawList(); };
    const td = document.createElement('td'); td.append(b); tr.append(td);
    return tr;
  }));
  const priced = list.filter((r) => r.cost !== null);
  $('t-qty').textContent = list.reduce((a, r) => a + r.qty, 0);
  $('t-kg').textContent = kg(list.reduce((a, r) => a + r.total, 0));
  /* A total that silently skips unpriced rows reads as the whole job. */
  $('t-cost').textContent = priced.length && priced.length === list.length ? inr(priced.reduce((a, r) => a + r.cost, 0)) : '—';
}

$('calc').addEventListener('input', (e) => { if (e.target.name === 'shape') drawDims(); run(); });
$('calc').addEventListener('submit', (e) => e.preventDefault());
$('add').onclick = () => { if (now) { list.push(now); drawList(); } };
$('clear').onclick = () => { list.length = 0; drawList(); };
$('csv').onclick = () => {
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const rows = [['Item', 'Pieces', 'Weight kg', 'Cost INR'], ...list.map((r) => [r.name, r.qty, r.total.toFixed(3), r.cost === null ? '' : r.cost.toFixed(2)])];
  /* The byte-order mark is what makes Excel read × correctly. */
  const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: 'jmc-cut-list.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
drawDims();
run();
