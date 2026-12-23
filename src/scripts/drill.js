import { THREADS, counterboreDepth, fitFor, simUrl } from '../lib/threads.js';

const $ = (id) => document.getElementById(id);
const put = (id, v, unit) => {
  $(id).textContent = v ?? '—';
  if (v != null) $(id).append(Object.assign(document.createElement('small'), { textContent: ` ${unit}` }));
};
function run() {
  const t = THREADS.find((x) => x.s === $('size').value);
  put('o-tap', t.tap, 'mm');
  put('o-clear', t[$('fit').value], 'mm');
  put('o-cb', t.cb && `${t.cb} × ${counterboreDepth(t.d)}`, 'deep');
  put('o-csk', t.csk, 'mm');
  const missing = !t.cb || !t.csk ? ' A dash means we could not confirm that figure; check the standard.' : '';
  $('o-note').textContent = `Head Ø${t.head} mm. Dowel of the same size: H7 hole, +${(fitFor(t.d).H7[1] / 1000).toFixed(3)} / 0 mm.${missing}`;
  const url = simUrl(t);
  $('sim').hidden = !url;
  if (url) $('sim').href = url;
  document.querySelectorAll('#chart tbody tr').forEach((r) => r.classList.toggle('on', r.dataset.s === t.s));
}
$('size').addEventListener('change', run);
$('fit').addEventListener('change', run);
run();
