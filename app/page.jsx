import { Suspense } from 'react';
import Link from 'next/link';
import TodayStrip from '../components/TodayStrip';
import { createClient } from '../lib/supabase/server';
import ListingCard from '../components/ListingCard';
import SearchBar from '../components/SearchBar';
import GuideCards from '../components/GuideCards';
import { GUIDE } from '../lib/products';
import { mergeGuides } from '../lib/guides';

export const revalidate = 300;

export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: categories }, { data: listings }, { data: posts }] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order').limit(8),
    supabase
      .from('listings')
      .select('*, categories(name, slug)')
      .eq('status', 'published')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('posts')
      .select('title, slug, excerpt, cover_image, created_at')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(3)
  ]);

  const articles = mergeGuides(posts).slice(0, 6);

  return (
    <>
      {/* Hero, search front and center */}
      <section
        className="relative bg-sea-800 bg-cover bg-center text-white"
        style={{ backgroundImage: "url('/images/promenade-hero.jpg')" }}
      >
        <div className="absolute inset-0 bg-sea-900/55" />
        <div className="relative mx-auto max-w-6xl px-4 py-28 text-center">
          <p className="mb-3 text-lg font-medium text-sand-200">
            Mirë se vini në Sarandë! 🇦🇱
          </p>
          <h1 className="font-display text-4xl font-semibold md:text-6xl">
            Your local guide to Saranda, Albania
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-sea-100">
            Beaches, things to do, places to eat and where to stay in Saranda, Ksamil and the
            Albanian Riviera.
          </p>
          <div className="mx-auto mt-8 max-w-xl">
            <SearchBar />
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <TodayStrip />
      </Suspense>

      {/* Guides, the most useful thing on the site for visitors */}
      {articles.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold text-slate-900">Plan your trip to Saranda</h2>
            <Link href="/blog" className="shrink-0 text-sm font-semibold text-sea-700 hover:underline">
              All guides →
            </Link>
          </div>
          <GuideCards guides={articles} />
        </section>
      )}

      {/* Quick tools */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pt-16 md:grid-cols-2">
        <Link
          href="/which-beach"
          className="group flex min-h-56 flex-col justify-end rounded-3xl bg-sea-800 bg-cover bg-center p-8 text-white"
          style={{ backgroundImage: "linear-gradient(to top, rgb(14 49 64 / .9), rgb(14 49 64 / .25)), url('/images/cards/beach.jpg')" }}
        >
          <h2 className="font-display text-2xl font-semibold">Which beach is right for you?</h2>
          <p className="mt-2 text-sea-100">
            Answer three questions. <span className="font-semibold text-white underline">Take the quiz</span>
          </p>
        </Link>
        <Link
          href="/cost-of-living-in-saranda"
          className="group flex min-h-56 flex-col justify-end rounded-3xl bg-sea-800 bg-cover bg-center p-8 text-white"
          style={{ backgroundImage: "linear-gradient(to top, rgb(14 49 64 / .9), rgb(14 49 64 / .25)), url('/images/cards/coast-hotels.jpg')" }}
        >
          <h2 className="font-display text-2xl font-semibold">What would it cost to live here?</h2>
          <p className="mt-2 text-sea-100">
            Rent, food and bills. <span className="font-semibold text-white underline">Work out your budget</span>
          </p>
        </Link>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-3xl font-semibold text-slate-900">Browse by category</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {(categories || []).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="card group relative block h-40 overflow-hidden"
            >
              {cat.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cat.image_url.replace('w=800', 'w=600').replace(/^\/images\/([a-z-]+\.jpg)$/, '/images/cards/$1')}
                  alt={cat.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-sea-100" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-sea-900/80 via-sea-900/20 to-transparent" />
              <h3 className="absolute bottom-3 left-4 font-semibold text-white">{cat.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest listings, fresh content, featured first */}
      {listings?.length > 0 && (
      <section className="bg-sea-50/60">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-semibold text-slate-900">Latest places</h2>
            <Link href="/listings" className="text-sm font-semibold text-sea-700 hover:underline">
              View all →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(listings || []).map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </div>
      </section>

      )}

      {/* Free travel guide, capture interest while it's hot */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-sea-700 px-8 py-12 text-center text-white md:flex-row md:text-left">
          <div className="text-6xl">📖</div>
          <div className="flex-1">
            <h2 className="font-display text-3xl font-semibold">The free Saranda travel guide</h2>
            <p className="mt-2 max-w-xl text-sea-100">
              Beaches, day trips, food, local phrases and insider tips, everything for your trip
              in one free PDF. No email required.
            </p>
          </div>
          <a
            href="/saranda-travel-guide.pdf"
            download
            className="btn-primary !bg-sand-400 hover:!bg-sand-500"
          >
            Download free guide
          </a>
          <Link href="/trip-planner" className="font-semibold text-white underline">
            Get the trip planner
          </Link>
        </div>
      </section>

      {/* Paid guide for people thinking about living here */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="grid items-center gap-8 rounded-3xl border border-sand-200 bg-sand-50 p-8 md:grid-cols-[200px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/moving-guide-01.jpg" alt="Cover of the Moving to Saranda guide" width="496" height="702" loading="lazy" className="mx-auto w-36 rounded-lg shadow-md md:w-full" />
          <div>
            <h2 className="font-display text-3xl font-semibold text-slate-900">Dreaming of living here?</h2>
            <p className="mt-3 max-w-xl text-lg text-slate-600">
              Our 25-page guide covers residency, monthly costs, finding a home, healthcare and your
              first three months.
            </p>
            <Link href="/moving-to-saranda" className="btn-primary mt-6">
              See the moving guide, {GUIDE.label}
            </Link>
          </div>
        </div>
      </section>

      {/* Speak like a local, charm before the goodbye */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="rounded-3xl border border-sand-200 bg-sand-50 px-8 py-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-sand-500">
            🇦🇱 Speak like a local
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { sq: 'Përshëndetje!', en: 'Hello!' },
              { sq: 'Faleminderit', en: 'Thank you' },
              { sq: 'Sa kushton?', en: 'How much is it?' },
              { sq: 'Gëzuar!', en: 'Cheers!' }
            ].map((p) => (
              <div key={p.sq}>
                <p className="font-display text-xl font-semibold text-slate-900">{p.sq}</p>
                <p className="mt-1 text-sm text-slate-500">{p.en}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-slate-400">
            Tip: locals nod "no" and shake their head for "yes", don't let it confuse you!
          </p>
        </div>
      </section>

      {/* Business CTA, last, aimed at owners */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div
          className="relative overflow-hidden rounded-3xl bg-sea-800 bg-cover bg-center px-8 py-14 text-center text-white"
          style={{ backgroundImage: "url('/images/sunset.jpg')" }}
        >
          <div className="absolute inset-0 bg-sea-900/60" />
          <div className="relative">
            <h2 className="font-display text-3xl font-semibold">Own a business in Saranda?</h2>
            <p className="mx-auto mt-3 max-w-lg text-sea-100">
              Be one of the first businesses on Saranda's new local guide. Add your listing in minutes.
            </p>
            <Link href="/pricing" className="btn-primary mt-6 !bg-sand-400 hover:!bg-sand-500">
              List your business
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
