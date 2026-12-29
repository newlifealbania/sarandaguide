import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '../../../lib/supabase/server';
import ListingCard from '../../../components/ListingCard';
import SuggestPlace from '../../../components/SuggestPlace';

import { guideBySlug } from '../../../lib/guides';

export const revalidate = 300;

// Search title and most useful guides for each category
const extras = {
  restaurants: { title: 'Restaurants in Saranda, Albania', guides: ['what-to-eat-and-prices-in-saranda'] },
  'hotels-stays': { title: 'Hotels & Places to Stay in Saranda', guides: ['where-to-stay-in-saranda', 'best-time-to-visit-saranda'] },
  beaches: { title: 'Beaches in Saranda & Ksamil', guides: ['best-beaches-in-saranda'] },
  'bars-nightlife': { title: 'Bars & Nightlife in Saranda', guides: ['best-time-to-visit-saranda'] },
  'things-to-do': { title: 'Things to Do in Saranda', guides: ['things-to-do-in-saranda', 'butrint-national-park-guide', 'corfu-to-saranda-ferry'] },
  cafes: { title: 'Cafés in Saranda', guides: ['what-to-eat-and-prices-in-saranda'] },
  shopping: { title: 'Shopping in Saranda', guides: ['things-to-do-in-saranda'] },
  services: { title: 'Services in Saranda: Car Rental, Transfers & More', guides: ['how-to-get-to-saranda'] }
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: cat } = await supabase.from('categories').select('id, name, description').eq('slug', slug).single();
  if (!cat) return { title: 'Category' };
  const { count } = await supabase
    .from('listings')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'published')
    .eq('category_id', cat.id);
  return {
    title: extras[slug]?.title || `${cat.name} in Saranda`,
    description: cat.description,
    // Keep empty categories out of Google until they have a listing
    ...(count === 0 && { robots: { index: false, follow: true } })
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: category } = await supabase.from('categories').select('*').eq('slug', slug).single();
  if (!category) notFound();

  const { data: listings } = await supabase
    .from('listings')
    .select('*, categories(name, slug)')
    .eq('status', 'published')
    .eq('category_id', category.id)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  const related = (extras[slug]?.guides || []).map(guideBySlug).filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold text-slate-900">{extras[slug]?.title || `${category.name} in Saranda`}</h1>
      {category.description && <p className="mt-3 max-w-2xl text-slate-600">{category.description}</p>}
      {listings?.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      ) : (
        <p className="mt-8 text-slate-600">
          We haven't added places here yet. Our guides below can help in the meantime.
        </p>
      )}
      {related.length > 0 && (
        <section className="mt-16 rounded-3xl bg-sea-50 p-8">
          <h2 className="font-display text-2xl font-semibold text-slate-900">Read before you go</h2>
          <ul className="mt-4 space-y-3">
            {related.map((g) => (
              <li key={g.slug}>
                <Link href={`/blog/${g.slug}`} className="font-medium text-sea-700 hover:underline">
                  {g.title}
                </Link>
                <p className="mt-1 text-sm text-slate-600">{g.excerpt}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!listings?.length && <SuggestPlace />}
    </div>
  );
}
