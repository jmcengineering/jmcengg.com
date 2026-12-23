import { readdirSync, readFileSync } from 'node:fs';
import { locs, findKey, normalise, fileFor, changedUrls } from '../indexnow.mjs';
let pass = 0, fail = 0;
const eq = (n, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : fail++; if (!ok) console.log('  FAIL', n, a, 'want', b); };
const U = (p) => `https://jmcengg.com${p}`;

const pub = readdirSync(new URL('../../public/', import.meta.url));
const key = findKey(pub);
eq('one key file', pub.filter((n) => /^[0-9a-f]{32}\.txt$/.test(n)).length, 1);
eq('it contains its own name', readFileSync(new URL(`../../public/${key}.txt`, import.meta.url), 'utf8'), key);
eq('robots.txt is not a key', findKey(['robots.txt']), null);
eq('reads a sitemap', locs('<loc>a</loc>\n<loc>b</loc>'), ['a', 'b']);
eq('folder page', fileFor(U('/insights/')), 'dist/insights/index.html');
eq('file page', fileFor(U('/terms.html')), 'dist/terms.html');
eq('a restyle is not a change', normalise('<link href="/_astro/a.B1-_x.css"> <p>x'), normalise('<link href="/_astro/a.Zz9.css">\n<p>x'));

const pages = { [U('/')]: 'same', [U('/a/')]: 'new text', [U('/b/')]: 'brand new' };
const live = async (u) => ({ [U('/')]: 'same', [U('/a/')]: 'old text' })[u] ?? null;
const args = { next: Object.keys(pages), previous: [U('/'), U('/a/'), U('/old/')], built: (u) => pages[u], live };
eq('changed, new and removed', await changedUrls({ ...args, first: false }), [U('/a/'), U('/b/'), U('/old/')]);
eq('first run reports everything', await changedUrls({ ...args, first: true }), [U('/'), U('/a/'), U('/b/'), U('/old/')]);
eq('nothing changed', await changedUrls({ next: [U('/')], previous: [U('/')], built: () => 'same', live, first: false }), []);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
