/* Tells Bing, and the other search engines that share IndexNow, which pages a
   deploy changed. Google does not take part.

     node scripts/indexnow.mjs plan    before publishing: compare live with dist
     node scripts/indexnow.mjs send    after publishing: report the differences

   IndexNow asks for changed pages only, and ignores sites that send
   everything every time, so the live site is read first and compared.

   The key is a file in public/ named after itself. It is meant to be public:
   it proves that whoever sends the list can also publish to the site. */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

export const SITE = 'https://jmcengg.com';
const DIST = 'dist';
const PLAN = 'indexnow-plan.json';

export const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
export const findKey = (names) => (names.find((n) => /^[0-9a-f]{32}\.txt$/.test(n)) || '').slice(0, -4) || null;

/* Stylesheet and script names carry a hash that changes with every restyle,
   on every page. That is not a change a reader or a search engine sees. */
export const normalise = (html) => html.replace(/\/_astro\/[\w.@-]+/g, '/_astro/x').replace(/\s+/g, ' ').trim();

export const fileFor = (url) => {
  const p = new URL(url).pathname;
  return DIST + (p.endsWith('/') ? `${p}index.html` : p);
};

/* `live` is a function from URL to its HTML, or null if it is not there. */
export async function changedUrls({ next, previous, built, live, first }) {
  const gone = previous.filter((u) => !next.includes(u));
  if (first) return [...next, ...gone];
  const checks = await Promise.all(next.map(async (u) => {
    const was = await live(u);
    return was === null || normalise(was) !== normalise(built(u)) ? u : null;
  }));
  return [...checks.filter(Boolean), ...gone];
}

async function get(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'cache-control': 'no-cache' } });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}

async function plan(key) {
  const liveMap = await get(`${SITE}/sitemap.xml`);
  const urls = await changedUrls({
    next: locs(readFileSync(`${DIST}/sitemap.xml`, 'utf8')),
    previous: locs(liveMap || ''),
    built: (u) => readFileSync(fileFor(u), 'utf8'),
    live: get,
    first: (await get(`${SITE}/${key}.txt`))?.trim() !== key,
  });
  writeFileSync(PLAN, JSON.stringify(urls));
  console.log(`${urls.length} page(s) to report:\n${urls.join('\n')}`);
}

async function send(key) {
  if (!existsSync(PLAN)) throw new Error('no plan was made before publishing');
  const urlList = JSON.parse(readFileSync(PLAN, 'utf8'));
  if (!urlList.length) return console.log('No page changed. Nothing to report.');

  /* The receiver reads the key straight back, so wait until it is served. */
  const keyLocation = `${SITE}/${key}.txt`;
  for (let i = 0; (await get(keyLocation))?.trim() !== key; i++) {
    if (i === 12) throw new Error(`${keyLocation} is not being served`);
    await new Promise((r) => setTimeout(r, 10000));
  }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation, urlList }),
  });
  if (!res.ok) throw new Error(`IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  console.log(`IndexNow accepted ${urlList.length} page(s), status ${res.status}.`);
}

if (process.argv[1]?.endsWith('indexnow.mjs')) {
  const key = findKey(readdirSync(DIST));
  try {
    if (!key) throw new Error('no key file in dist');
    await { plan, send }[process.argv[2]](key);
  } catch (e) {
    /* The site is already published by now. A search engine being away is
       worth a warning and not a failed deploy. */
    console.log(`::warning title=IndexNow::${e.message}`);
  }
}
