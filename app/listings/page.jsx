import { createClient } from '../../lib/supabase/server';
import ListingCard from '../../components/ListingCard';
import Link from 'next/link';
import GuideCards from '../../components/GuideCards';
import SuggestPlace from '../../components/SuggestPlace';
import { mergeGuides } from '../../lib/guides';
import { searchGuides } from '../../lib/search';

export const metadata = { title: 'Places in Saranda: Restaurants, Hotels & More',
  description: 'Search restaurants, hotels, bars, tours and services in Saranda and Ksamil, Albania.' };
export const dynamic = 'force-dynamic';

export default async function ListingsPage({ searchParams }) {
  const params = await searchParams;
  const q = params?.q || '';
  const categorySlug = params?.category || '';
  const supabase = await createClient();

  const { data: categories } = await supabase.from('categories').select('*').order('sort_order');

  let query = supabase
    .from('listings')
    .select('*, categories(name, slug)')
    .eq('status', 'published')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  // Commas and brackets would break the database filter
  const term = q.replace(/[,()%\\]/g, ' ').trim();
  if (term) query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%,address.ilike.%${term}%`);
  if (categorySlug) {
    const cat = categories?.find((c) => c.slug === categorySlug);
    if (cat) query = query.eq('category_id', cat.id);
  }

  const [{ data: listings }, { data: posts }] = await Promise.all([
    query,
    supabase
      .from('posts')
      .select('title, slug, excerpt, content, cover_image')
      .eq('published', true)
      .order('created_at', { ascending: false })
  ]);
  const articles = mergeGuides(posts);
  const matches = q ? searchGuides(q, articles) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold text-slate-900">
        {q ? `Results for “${q}”` : 'Places to go in Saranda'}
      </h1>

      {/* Category filter pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/listings"
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${
            !categorySlug ? 'bg-sea-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All
        </Link>
        {(categories || []).map((cat) => (
          <Link
            key={cat.id}
            href={`/listings?category=${cat.slug}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              categorySlug === cat.slug
                ? 'bg-sea-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {listings?.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      ) : (
        !matches.length && (
          <p className="mt-10 text-slate-600">
            {q
              ? `We don't have anything for “${q}” yet. These guides may help.`
              : "We haven't added places here yet. Start with our guides."}
          </p>
        )
      )}

      {matches.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold text-slate-900">Guides</h2>
          <ul className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
            {matches.map((m) => (
              <li key={m.href} className="py-4">
                <Link href={m.href} className="text-lg font-semibold text-sea-700 hover:underline">
                  {m.title}
                </Link>
                <p className="mt-1 text-slate-600">{m.excerpt}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!listings?.length && !matches.length && <GuideCards guides={articles.slice(0, 3)} />}
      {!listings?.length && <SuggestPlace />}
    </div>
  );
}
