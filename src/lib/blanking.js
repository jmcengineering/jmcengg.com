/* Blanking and piercing force, and punch and die sizes. mm, N/mm², kN.

   Shear strengths are the upper end of published ranges, so the answer errs
   towards too much press rather than too little. Clearances are JMC's own
   working figures from the progressive die article (CRCA to 2 mm: 5-8% per
   side; SS 304 and heavy HR: 10-12%) and typical values for the soft metals.
   Both are starting points and both are editable on the page. */
export const SHEETS = [
  { id: 'crca', name: 'CRCA (IS 513 CR2–CR4)', shear: 300, clearance: 6 },
  { id: 'crca1', name: 'CRCA (IS 513 CR1)', shear: 330, clearance: 7 },
  { id: 'hr', name: 'HR sheet (IS 1079)', shear: 350, clearance: 8 },
  { id: 'e250', name: 'Structural plate (IS 2062 E250)', shear: 400, clearance: 10 },
  { id: 'ss304', name: 'SS 304, annealed', shear: 520, clearance: 11 },
  { id: 'al', name: 'Aluminium, soft (1100-O)', shear: 110, clearance: 5 },
  { id: 'al6061', name: 'Aluminium 6061-T6', shear: 210, clearance: 6 },
  { id: 'brass', name: 'Brass, half hard', shear: 300, clearance: 5 },
  { id: 'cu', name: 'Copper, half hard', shear: 220, clearance: 5 },
];

/* The percentage rises with thickness for the steels the article splits. */
export function clearanceFor(sheet, t) {
  if (sheet.id.startsWith('crca') && t > 2) return 8;
  if (sheet.id === 'hr' && t > 3) return 11;
  return sheet.clearance;
}

export const KN_PER_TONNE = 9.80665;
const ok = (...n) => n.every((x) => Number.isFinite(x) && x > 0);

export function perimeter(shape, v) {
  if (shape === 'round') return ok(v.d) ? Math.PI * v.d : null;
  if (shape === 'rect') {
    const r = v.r || 0;
    if (!ok(v.a, v.b) || r < 0 || r * 2 > Math.min(v.a, v.b)) return null;
    return 2 * (v.a + v.b) - 8 * r + 2 * Math.PI * r;
  }
  if (shape === 'custom') return ok(v.p) ? v.p : null;
  return null;
}

/* cut: total length cut in one stroke. stripPct: stripping allowance as a
   percentage of cutting force. usePct: how much of the press rating to use. */
export function pressLoad({ cut, t, shear, stripPct = 0, usePct = 100 }) {
  if (!ok(cut, t, shear, usePct) || !(stripPct >= 0)) return null;
  const cutting = (cut * t * shear) / 1000;
  const stripping = (cutting * stripPct) / 100;
  const total = cutting + stripping;
  return { cutting, stripping, total, tonnes: total / KN_PER_TONNE, press: total / KN_PER_TONNE / (usePct / 100) };
}

/* The hole takes the punch size; the blank takes the die size. */
export function toolSizes(size, t, pct) {
  if (!ok(size, t) || !(pct >= 0)) return null;
  const c = (t * pct) / 100;
  return { perSide: c, blanking: { punch: size - 2 * c, die: size }, piercing: { punch: size, die: size + 2 * c } };
}

/* The next size up in the presses commonly found in Indian shops. */
export const PRESSES = [5, 10, 20, 30, 50, 63, 75, 100, 150, 200, 250, 300, 400, 500, 630, 800, 1000];
export const nextPress = (tonnes) => PRESSES.find((p) => p >= tonnes) || null;
