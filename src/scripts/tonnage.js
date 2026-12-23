import { SHEETS, clearanceFor, perimeter, pressLoad, toolSizes, nextPress, KN_PER_TONNE } from '../lib/blanking.js';

const $ = (id) => document.getElementById(id);
const num = (id) => parseFloat($(id).value);
const f = (v, d = 2) => String(Number(v.toFixed(d)));
const put = (id, v, unit) => {
  $(id).textContent = v;
  if (unit) $(id).append(Object.assign(document.createElement('small'), { textContent: ` ${unit}` }));
};
const note = (text) => Object.assign(document.createElement('div'), { className: 'note warn', textContent: text });
const sheet = () => SHEETS.find((s) => s.id === $('mat').value);

/* Clearance follows the material and thickness until somebody types their own. */
let ownClearance = false;

function run() {
  const shape = $('shape').value, t = num('t'), pct = num('c'), warn = [];
  document.querySelectorAll('[data-for]').forEach((el) => { el.hidden = el.dataset.for !== shape; });
  const holes = Math.max(0, Math.floor(num('hn')) || 0), hd = num('hd');
  const v = { a: num('a'), b: num('b'), r: num('r') || 0, d: num('d'), p: num('p') };
  const outline = shape === 'none' ? 0 : perimeter(shape, v);
  const pierced = holes ? perimeter('round', { d: hd }) : 0;
  const cut = outline === null || pierced === null ? null : outline + holes * pierced;
  const load = cut ? pressLoad({ cut, t, shear: num('shear'), stripPct: num('strip'), usePct: num('use') }) : null;
  const c = toolSizes(1, t, pct);

  if (!load || !c) {
    ['o-t', 'o-total', 'o-press', 'o-c'].forEach((id) => put(id, '—'));
    $('work').textContent = 'Fill in the sheet and at least one cut. Sizes must be more than zero, and a corner radius cannot be more than half the shorter side.';
    $('warn').replaceChildren();
    $('sizes').hidden = true;
    return;
  }
  const press = nextPress(load.press);
  put('o-t', f(load.cutting / KN_PER_TONNE, 1), 'tonnes');
  put('o-total', f(load.tonnes, 1), 'tonnes');
  put('o-press', press ?? 'Over 1000', 'tonnes');
  put('o-c', f(c.perSide, 3), 'mm');
  $('work').textContent = `Cut length ${f(cut, 1)} mm × ${f(t)} mm × ${f(num('shear'))} N/mm² = ${f(load.cutting, 1)} kN cutting, plus ${f(load.stripping, 1)} kN stripping. At ${f(num('use'))}% of its rating the press needs ${f(load.press, 1)} tonnes${press ? `, so the next common size is ${press}` : ''}.`;

  const rows = [];
  const s = (x) => toolSizes(x, t, pct);
  if (shape === 'round') rows.push(['Blank', `Ø${f(s(v.d).blanking.punch, 3)}`, `Ø${f(v.d, 3)}`]);
  if (shape === 'rect') rows.push(['Blank', `${f(s(v.a).blanking.punch, 3)} × ${f(s(v.b).blanking.punch, 3)}`, `${f(v.a, 3)} × ${f(v.b, 3)}`]);
  if (shape === 'custom') rows.push(['Blank', `Outline less ${f(c.perSide, 3)} all round`, 'Blank outline']);
  if (holes) rows.push([`Hole${holes > 1 ? `s, ${holes} off` : ''}`, `Ø${f(hd, 3)}`, `Ø${f(s(hd).piercing.die, 3)}`]);
  $('sizes').hidden = false;
  $('sizes').querySelector('tbody').replaceChildren(...rows.map((r) => {
    const tr = document.createElement('tr');
    r.forEach((x) => tr.append(Object.assign(document.createElement('td'), { textContent: x })));
    return tr;
  }));

  if (holes && hd < t) warn.push(`The ${f(hd)} mm hole is smaller than the sheet is thick. A plain punch is likely to break; it needs a guided, stepped punch, or the hole should be drilled.`);
  $('warn').replaceChildren(...warn.map(note));
}

$('calc').addEventListener('input', (e) => {
  if (e.target.id === 'c') ownClearance = true;
  if (e.target.id === 'mat') { $('shear').value = sheet().shear; ownClearance = false; }
  if ((e.target.id === 'mat' || e.target.id === 't') && !ownClearance) $('c').value = clearanceFor(sheet(), num('t'));
  run();
});
$('calc').addEventListener('submit', (e) => e.preventDefault());
run();
