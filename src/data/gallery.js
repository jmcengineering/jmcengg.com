/* The Our Work gallery, read from src/data/works.json at build time.

   One place decides the display order and whether the gallery has earned a
   page of its own, because four things have to agree on that: the page, the
   navigation, the footer and the sitemap. */
import data from './works.json';

/* Below this, /our-work/ is not built and "Works" points at the homepage
   section. A page holding three photographs is thinner than no page: it is
   what a buyer remembers, and what Google scores the site on. The page
   appears by itself on the first build after the sixth upload. */
export const MIN_FOR_PAGE = 6;

/* How many the homepage shows once the full page exists to hold the rest. */
export const HOME_LIMIT = 6;

export const works = [...data.photos].sort(
  (a, b) => (b.featured === true) - (a.featured === true) || (a.order ?? 0) - (b.order ?? 0)
);
export const heroWork = works[0] || null;
export const hasWorkPage = works.length >= MIN_FOR_PAGE;
export const WORK_PATH = '/our-work/';

/* `prefix` is '' on the homepage and '/' everywhere else. */
export const worksHref = (prefix) => (hasWorkPage ? WORK_PATH : `${prefix}#works`);

export const altFor = (p) => p.alt || `${p.label} — JMC Engineering, Padi, Chennai`;

/* ImageObject per photograph: the name and description the admin panel asks
   for are nearly all Google Images has to go on. */
export function galleryLd(id, name) {
  const SITE = 'https://jmcengg.com';
  if (!works.length) return null;
  return {
    '@type': 'ImageGallery',
    '@id': id,
    name,
    isPartOf: { '@id': `${SITE}/#website` },
    associatedMedia: works.map((p) => ({
      '@type': 'ImageObject',
      contentUrl: SITE + p.file,
      name: p.label,
      ...(p.alt ? { description: p.alt } : {}),
      ...(p.w ? { width: p.w } : {}),
      ...(p.h ? { height: p.h } : {}),
      creditText: 'JMC Engineering',
      creator: { '@id': `${SITE}/#business` },
    })),
  };
}
