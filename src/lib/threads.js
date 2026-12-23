/* Metric coarse threads and the holes that go with them.

   tap   tapping drill, ISO 2306
   fine/medium/coarse   clearance holes, ISO 273
   head  ISO 4762 cap screw head diameter
   cb    counterbore for that head, DIN 974-1 series 1. It is bigger than the
         head. This chart used to list the head diameter here, and a cap screw
         does not go into a hole its own size.
   csk   countersink at the surface: ISO 10642 theoretical head diameter, 90°

   null means the figure could not be confirmed against two sources, and the
   page prints a dash. Do not fill one in from memory. */
export const THREADS = [
  { s: 'M2', d: 2, p: 0.4, tap: 1.6, fine: 2.2, medium: 2.4, coarse: 2.6, head: 3.8, cb: null, csk: null },
  { s: 'M2.5', d: 2.5, p: 0.45, tap: 2.05, fine: 2.7, medium: 2.9, coarse: 3.1, head: 4.5, cb: null, csk: null },
  { s: 'M3', d: 3, p: 0.5, tap: 2.5, fine: 3.2, medium: 3.4, coarse: 3.6, head: 5.5, cb: 6.5, csk: 6.72 },
  { s: 'M4', d: 4, p: 0.7, tap: 3.3, fine: 4.3, medium: 4.5, coarse: 4.8, head: 7, cb: 8, csk: 8.96 },
  { s: 'M5', d: 5, p: 0.8, tap: 4.2, fine: 5.3, medium: 5.5, coarse: 5.8, head: 8.5, cb: 10, csk: 11.2 },
  { s: 'M6', d: 6, p: 1, tap: 5, fine: 6.4, medium: 6.6, coarse: 7, head: 10, cb: 11, csk: 13.44 },
  { s: 'M8', d: 8, p: 1.25, tap: 6.8, fine: 8.4, medium: 9, coarse: 10, head: 13, cb: 15, csk: 17.92 },
  { s: 'M10', d: 10, p: 1.5, tap: 8.5, fine: 10.5, medium: 11, coarse: 12, head: 16, cb: 18, csk: 22.4 },
  { s: 'M12', d: 12, p: 1.75, tap: 10.2, fine: 13, medium: 13.5, coarse: 14.5, head: 18, cb: 20, csk: 26.88 },
  { s: 'M14', d: 14, p: 2, tap: 12, fine: 15, medium: 15.5, coarse: 16.5, head: 21, cb: null, csk: 30.8 },
  { s: 'M16', d: 16, p: 2, tap: 14, fine: 17, medium: 17.5, coarse: 18.5, head: 24, cb: 26, csk: 33.6 },
  { s: 'M18', d: 18, p: 2.5, tap: 15.5, fine: 19, medium: 20, coarse: 21, head: 27, cb: null, csk: null },
  { s: 'M20', d: 20, p: 2.5, tap: 17.5, fine: 21, medium: 22, coarse: 24, head: 30, cb: 33, csk: 40.32 },
  { s: 'M22', d: 22, p: 2.5, tap: 19.5, fine: 23, medium: 24, coarse: 26, head: 33, cb: null, csk: null },
  { s: 'M24', d: 24, p: 3, tap: 21, fine: 25, medium: 26, coarse: 28, head: 36, cb: 40, csk: null },
  { s: 'M27', d: 27, p: 3, tap: 24, fine: 28, medium: 30, coarse: 32, head: 40, cb: null, csk: null },
  { s: 'M30', d: 30, p: 3.5, tap: 26.5, fine: 31, medium: 33, coarse: 35, head: 45, cb: 50, csk: null },
];

/* Head height equals the thread size on ISO 4762. The extra sinks the head
   just below the face. */
export function counterboreDepth(d) {
  const extra = d <= 6 ? 0.4 : d <= 20 ? 0.6 : d <= 27 ? 0.8 : 1;
  return Math.round((d + extra) * 10) / 10;
}

/* Fine pitch: size, pitch, tapping drill. */
export const FINE = [
  ['M8', 1, 7], ['M10', 1, 9], ['M10', 1.25, 8.8], ['M12', 1.25, 10.8], ['M12', 1.5, 10.5],
  ['M14', 1.5, 12.5], ['M16', 1.5, 14.5], ['M18', 1.5, 16.5], ['M20', 1.5, 18.5], ['M22', 1.5, 20.5],
  ['M24', 2, 22], ['M27', 2, 25], ['M30', 2, 28],
];

/* ISO 286 limits in µm, by nominal diameter band: [over, up to and incl.]. */
export const FITS = [
  { over: 0, to: 3, H7: [0, 10], g6: [-8, -2], h6: [-6, 0], m6: [2, 8], p6: [6, 12] },
  { over: 3, to: 6, H7: [0, 12], g6: [-12, -4], h6: [-8, 0], m6: [4, 12], p6: [12, 20] },
  { over: 6, to: 10, H7: [0, 15], g6: [-14, -5], h6: [-9, 0], m6: [6, 15], p6: [15, 24] },
  { over: 10, to: 18, H7: [0, 18], g6: [-17, -6], h6: [-11, 0], m6: [7, 18], p6: [18, 29] },
  { over: 18, to: 30, H7: [0, 21], g6: [-20, -7], h6: [-13, 0], m6: [8, 21], p6: [22, 35] },
  { over: 30, to: 50, H7: [0, 25], g6: [-25, -9], h6: [-16, 0], m6: [9, 25], p6: [26, 42] },
  { over: 50, to: 80, H7: [0, 30], g6: [-29, -10], h6: [-19, 0], m6: [11, 30], p6: [32, 51] },
  { over: 80, to: 120, H7: [0, 35], g6: [-34, -12], h6: [-22, 0], m6: [13, 35], p6: [37, 59] },
];
export const fitFor = (d) => FITS.find((f) => d > f.over && d <= f.to) || null;

/* The 3D simulation draws all four holes, so it needs every figure. */
export const simUrl = (t) =>
  t.cb && t.csk
    ? `/drill-simulation.html?${new URLSearchParams({ size: t.s, tap: t.tap, pitch: t.p, cl: t.medium, cb: t.cb, cbd: counterboreDepth(t.d), csk: t.csk })}`
    : null;
