/* The free calculators. The homepage, footer, sidebars and the calculator
   pages all list them from here. */
export const TOOLS = [
  { href: '/press-tonnage-calculator/', name: 'Press Tonnage Calculator', blurb: 'Blanking and piercing force, press size, die clearance and punch and die sizes for CRCA, HR, stainless and aluminium.', icon: 'M4 21h16M6 21v-5h12v5M9 3h6v6H9zM12 9v4M7 13h10' },
  { href: '/drill-calculator/', name: 'Tap Drill & Clearance Chart', blurb: 'Tap drill, clearance, counterbore and countersink sizes for M2 to M30, with dowel and shaft fits and a 3D drilling view.', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 3v3M12 18v3M3 12h3M18 12h3' },
  { href: '/pcd-calculator/', name: 'PCD Hole Calculator', blurb: 'Bolt circle coordinates for jig boring, CNC drilling and wire-cut, with web checks, and DXF, G-code, CSV and PDF export.', icon: 'M12 5a7 7 0 100 14 7 7 0 000-14zM12 2.5v3M12 18.5v3M3.5 7.5l2.6 1.5M17.9 15l2.6 1.5M3.5 16.5L6.1 15M17.9 9l2.6-1.5' },
  { href: '/metal-weight-calculator/', name: 'Metal Weight Calculator', blurb: 'Weight and cost of round, square, flat and hex bar, plate and pipe in MS, stainless, aluminium and tool steel, with a cut list.', icon: 'M12 3v18M5 7h14M7 7l-3 7a3.5 3.5 0 007 0zM17 7l-3 7a3.5 3.5 0 007 0z' },
];

const SITE = 'https://jmcengg.com';
export const toolLd = (href, name, description) => ({
  '@context': 'https://schema.org', '@type': 'WebApplication', name, description,
  url: SITE + href, applicationCategory: 'EngineeringApplication', operatingSystem: 'Any',
  isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  publisher: { '@id': `${SITE}/#business` },
});
export const faqLd = (faq) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
