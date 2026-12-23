/* The calculators' arithmetic, against figures worked by hand or published. */
import { readFileSync } from 'node:fs';
import { METALS, weightKg, kgPerMetre } from '../../src/lib/metals.js';
import { THREADS, FINE, FITS, fitFor, counterboreDepth, simUrl } from '../../src/lib/threads.js';
import { perimeter, pressLoad, toolSizes, nextPress, SHEETS, clearanceFor } from '../../src/lib/blanking.js';

let pass = 0, fail = 0;
const check = (n, ok, got) => { ok ? pass++ : fail++; if (!ok) console.log('  FAIL', n, got ?? ''); };
const near = (n, got, want, tol = 0.005) => check(n, Math.abs(got - want) <= tol, `${got} want ${want}`);
const MS = 7850;

near('20 mm round is 2.466 kg/m', kgPerMetre('round', { d: 20 }, MS), 2.466, 0.001);
near('d squared over 162 agrees', kgPerMetre('round', { d: 12 }, MS), 144 / 162.2, 0.002);
near('2000 x 1000 x 10 plate is 157 kg', weightKg('plate', { w: 1000, t: 10 }, 2000, MS), 157);
near('25 square is 4.906 kg/m', kgPerMetre('square', { a: 25 }, MS), 4.906, 0.001);
near('24 A/F hex is 3.916 kg/m', kgPerMetre('hex', { f: 24 }, MS), 3.916, 0.001);
near('48.3 x 3.2 pipe is 3.56 kg/m', kgPerMetre('pipe', { d: 48.3, t: 3.2 }, MS), 3.56);
near('solid pipe equals round bar', weightKg('pipe', { d: 20, t: 10 }, 1000, MS), kgPerMetre('round', { d: 20 }, MS), 1e-9);
check('pipe wall too thick', weightKg('pipe', { d: 20, t: 11 }, 1000, MS) === null);
check('blank input', weightKg('round', { d: NaN }, 1000, MS) === null);
check('zero length', weightKg('round', { d: 20 }, 0, MS) === null);
check('densities are plausible', METALS.every((m) => m.density > 2000 && m.density < 9000));

for (const t of THREADS) {
  check(`${t.s} tap drill is size less pitch`, Math.abs(t.d - t.p - t.tap) <= 0.06, t.tap);
  check(`${t.s} clearance runs in order`, t.d < t.fine && t.fine < t.medium && t.medium < t.coarse);
  if (t.cb) check(`${t.s} head fits its counterbore`, t.cb >= t.head + 1, t.cb);
  if (t.csk) check(`${t.s} countersink`, Math.abs(t.csk - t.d * 2.24) < 0.01 || [14, 16, 20].includes(t.d), t.csk);
  check(`${t.s} counterbore covers the head height`, counterboreDepth(t.d) > t.d);
}
for (const [s, p, tap] of FINE) check(`${s}x${p}`, Math.abs(Number(s.slice(1)) - p - tap) <= 0.06, tap);
check('simulation only where every figure exists', simUrl(THREADS[0]) === null && simUrl(THREADS[6]).includes('cb=15'));
check('H7 at 6 mm is +12', fitFor(6).H7[1] === 12);
check('H7 at 10 mm is +15', fitFor(10).H7[1] === 15);
check('H7 at 20 mm is +21', fitFor(20).H7[1] === 21);
check('fit bands join up', FITS.every((f, i) => i === 0 || f.over === FITS[i - 1].to));

/* The PCD calculator carries its own presets; they must agree with these. */
const pcd = readFileSync(new URL('../../src/scripts/pcd.js', import.meta.url), 'utf8');
for (const m of pcd.matchAll(/^\s+(M\d+):\s+\{ clear: ([\d.]+),\s+tap: ([\d.]+)/gm)) {
  const t = THREADS.find((x) => x.s === m[1]);
  check(`PCD preset ${m[1]}`, t.medium === Number(m[2]) && t.tap === Number(m[3]), m[0].trim());
}

near('50 mm round perimeter', perimeter('round', { d: 50 }), 157.08);
near('100 x 60 rectangle', perimeter('rect', { a: 100, b: 60 }), 320);
near('rounded corners', perimeter('rect', { a: 100, b: 60, r: 10 }), 302.83);
near('all radius is a circle', perimeter('rect', { a: 40, b: 40, r: 20 }), Math.PI * 40, 1e-9);
check('radius too big', perimeter('rect', { a: 40, b: 30, r: 16 }) === null);
const f = pressLoad({ cut: 320, t: 2, shear: 300, stripPct: 15, usePct: 70 });
near('cutting 192 kN', f.cutting, 192); near('stripping 28.8 kN', f.stripping, 28.8);
near('22.5 tonnes', f.tonnes, 22.52); near('32.2 tonne press', f.press, 32.165);
check('next press is 50', nextPress(f.press) === 50);
check('beyond the list', nextPress(5000) === null);
check('no thickness', pressLoad({ cut: 320, t: 0, shear: 300 }) === null);
const z = toolSizes(50, 2, 6);
near('clearance per side', z.perSide, 0.12, 1e-9); near('blanking punch', z.blanking.punch, 49.76, 1e-9);
near('blanking die', z.blanking.die, 50, 1e-9); near('piercing die', z.piercing.die, 50.24, 1e-9);

const sheet = (id) => SHEETS.find((x) => x.id === id);
check('thin CRCA is 5-8%', clearanceFor(sheet('crca'), 1.6) === 6);
check('HR above 3 mm is 10-12%', clearanceFor(sheet('hr'), 4) === 11 && clearanceFor(sheet('hr'), 3) === 8);
check('SS 304 is 10-12%', clearanceFor(sheet('ss304'), 1) === 11);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
