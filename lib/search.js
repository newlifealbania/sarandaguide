import { itineraries } from './itineraries';

const pages = [
  {
    href: '/trip-planner',
    title: 'Free Saranda trip planner',
    excerpt: 'Itineraries, checklists, fill-in day pages and a budget spreadsheet to download.',
    text: 'plan planner trip budget spreadsheet pdf download packing checklist'
  },
  {
    href: '/moving-to-saranda',
    title: 'Moving to Saranda: the complete guide',
    excerpt: 'Residency, taxes, monthly costs, renting, healthcare and daily life.',
    text: 'move moving live living residency residence permit visa rent apartment tax retire retirement expat nomad cost'
  },
  {
    href: '/cost-of-living-in-saranda',
    title: 'Cost of living in Saranda: calculator',
    excerpt: 'Work out a monthly budget for rent, food, bills and insurance.',
    text: 'cost living budget rent prices monthly calculator money'
  },
  {
    href: '/which-beach',
    title: 'Which Saranda beach is right for you?',
    excerpt: 'A quick quiz to find the best beach for your day.',
    text: 'beach beaches quiz swim ksamil mango'
  },
  ...Object.entries(itineraries).map(([slug, it]) => ({
    href: `/itineraries/${slug}`,
    title: it.title,
    excerpt: it.description,
    text: `itinerary days ${it.intro} ${it.days.map((d) => `${d.name} ${d.items.join(' ')}`).join(' ')}`
  }))
];

// "Lëkurësi" and "lekuresi" should both match
const plain = (s) =>
  (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const SKIP = new Set(['the', 'a', 'an', 'in', 'to', 'of', 'for', 'and', 'at', 'on', 'is', 'how', 'what', 'where', 'saranda', 'sarande', 'albania']);

// Finds guides and pages for a search. A match in the title counts most.
export function searchGuides(q, articles) {
  const all = plain(q).match(/[a-z0-9]+/g) || [];
  const words = all.filter((w) => !SKIP.has(w));
  if (!all.length) return [];
  const docs = [
    ...articles.map((a) => ({ href: `/blog/${a.slug}`, title: a.title, excerpt: a.excerpt, text: a.content, keywords: a.keywords })),
    ...pages
  ];
  if (!words.length) return docs.slice(0, 6);
  return docs
    .map((d) => {
      const [title, excerpt, text] = [`${d.title} ${d.keywords || ''}`, d.excerpt, d.text].map(plain);
      let score = 0;
      for (const w of words) {
        // Let "restaurants" find "restaurant"
        const stem = w.length > 4 ? w.replace(/(es|s)$/, '') : w;
        if (title.includes(stem)) score += 10;
        if (excerpt.includes(stem)) score += 4;
        score += Math.min(text.split(stem).length - 1, 5);
      }
      return { ...d, score };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}
