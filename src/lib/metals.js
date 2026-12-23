/* Weights of bar, plate and pipe. Used at build time for the charts and in the
   browser for the calculator, so the two cannot disagree. mm in, kg out. */

export const METALS = [
  { id: 'ms', name: 'Mild steel (MS)', density: 7850, grade: 'IS 2062, CRCA, HR' },
  { id: 'en8', name: 'EN8', density: 7850, grade: 'BS 970 080M40' },
  { id: 'en24', name: 'EN24', density: 7850, grade: 'BS 970 817M40' },
  { id: 'd2', name: 'D2 / HCHCr', density: 7700, grade: 'AISI D2 tool steel' },
  { id: 'ss304', name: 'SS 304', density: 7930, grade: 'AISI 304' },
  { id: 'ss316', name: 'SS 316', density: 7980, grade: 'AISI 316' },
  { id: 'ci', name: 'Cast iron', density: 7200, grade: 'IS 210 FG 200' },
  { id: 'al', name: 'Aluminium', density: 2700, grade: '6061, 6082' },
  { id: 'brass', name: 'Brass', density: 8500, grade: 'CZ121, CZ108' },
  { id: 'cu', name: 'Copper', density: 8960, grade: 'C101, C110' },
  { id: 'ti', name: 'Titanium', density: 4500, grade: 'Grade 2, Grade 5' },
];

/* `dims` are the inputs besides length. `area` is the cross-section in mm². */
export const SHAPES = {
  round: { name: 'Round bar', dims: [['d', 'Diameter', 25]], area: (v) => (Math.PI / 4) * v.d ** 2 },
  plate: { name: 'Plate / sheet', dims: [['w', 'Width', 1250], ['t', 'Thickness', 3]], area: (v) => v.w * v.t },
  flat: { name: 'Flat bar', dims: [['w', 'Width', 50], ['t', 'Thickness', 10]], area: (v) => v.w * v.t },
  square: { name: 'Square bar', dims: [['a', 'Side', 25]], area: (v) => v.a ** 2 },
  hex: { name: 'Hex bar', dims: [['f', 'Across flats', 24]], area: (v) => (Math.sqrt(3) / 2) * v.f ** 2 },
  pipe: { name: 'Pipe / tube', dims: [['d', 'Outside diameter', 48.3], ['t', 'Wall thickness', 3.2]], area: (v) => Math.PI * (v.d - v.t) * v.t },
};

/* Returns null for anything that is not a real piece of metal, including a
   pipe whose wall meets in the middle. */
export function weightKg(shape, v, length, density) {
  const s = SHAPES[shape];
  if (!s || ![...s.dims.map(([k]) => v[k]), length, density].every((n) => Number.isFinite(n) && n > 0)) return null;
  if (shape === 'pipe' && v.t * 2 > v.d) return null;
  return (s.area(v) * length * density) / 1e9;
}

export const kgPerMetre = (shape, v, density) => weightKg(shape, v, 1000, density);
