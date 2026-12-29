import Link from 'next/link';

// The site's own photos have a small version for cards
const cardImage = (src) => src?.replace(/^\/images\/([a-z-]+\.jpg)$/, '/images/cards/$1');

export default function GuideCards({ guides }) {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {guides.map((g) => (
        <Link key={g.slug} href={`/blog/${g.slug}`} className="card group block">
          {g.cover_image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cardImage(g.cover_image)} alt={g.cover_alt || ''} loading="lazy" className="h-44 w-full object-cover" />
          )}
          <div className="p-4">
            <h3 className="font-semibold text-slate-900 group-hover:text-sea-700">{g.title}</h3>
            <p className="mt-2 line-clamp-2 text-sm text-slate-500">{g.excerpt}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
