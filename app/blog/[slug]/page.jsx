import { notFound } from 'next/navigation';
import Link from 'next/link';
import { marked } from 'marked';
import { createClient } from '../../../lib/supabase/server';
import { guideBySlug, mergeGuides } from '../../../lib/guides';
import { SITE_URL, SITE_NAME, jsonLdString } from '../../../lib/site';

export const revalidate = 300;

// An article from the admin panel, or else a built-in guide
async function getPost(slug) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  return data || guideBySlug(slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Article' };
  return {
    // Guide titles are already full length, so skip the "| Saranda Guide" ending
    title: { absolute: post.title },
    description: post.excerpt,
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      url: './',
      images: [post.cover_image || '/opengraph-image.jpg']
    }
  };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const html = marked.parse(post.content || '');
  const more = mergeGuides([]).filter((g) => g.slug !== slug).slice(0, 4);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.created_at,
    dateModified: post.updated_at || post.created_at,
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
    ...(post.cover_image && { image: new URL(post.cover_image, SITE_URL).href }),
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL }
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/blog" className="hover:text-sea-700">Travel guide</Link>
      </nav>
      <p className="text-sm text-slate-400">
        {post.updated_at ? 'Updated ' : ''}
        {new Date(post.created_at).toLocaleDateString('en-GB', {
          day: 'numeric', month: 'long', year: 'numeric'
        })}
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-slate-900">{post.heading || post.title}</h1>
      {post.cover_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.cover_image} alt={post.cover_alt || ''} className="mt-8 w-full rounded-2xl object-cover" />
      )}
      <div
        className="prose-custom mt-8 space-y-4 leading-relaxed text-slate-700 [&_a]:text-sea-700 [&_a]:underline [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-slate-900 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-slate-900 [&_li]:ml-5 [&_ul]:list-disc [&_ol]:list-decimal [&_ol]:space-y-2 [&_ul]:space-y-2 [&_table]:my-6 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:text-sm [&_th]:border-b-2 [&_th]:border-sea-200 [&_th]:p-3 [&_th]:text-left [&_td]:border-b [&_td]:border-slate-200 [&_td]:p-3 [&_td]:align-top"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <div className="mt-12 rounded-3xl bg-sea-50 p-8 text-center">
        <h2 className="font-display text-xl font-semibold text-slate-900">Plan it all in one place</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Download our free trip planner and budget spreadsheet, with ready-made itineraries.
        </p>
        <Link href="/trip-planner" className="btn-primary mt-5">Get the free planner</Link>
      </div>
      <aside className="mt-14 border-t border-slate-200 pt-8">
        <h2 className="font-display text-2xl font-semibold text-slate-900">More Saranda guides</h2>
        <ul className="mt-4 space-y-3">
          {more.map((g) => (
            <li key={g.slug}>
              <Link href={`/blog/${g.slug}`} className="font-medium text-sea-700 hover:underline">
                {g.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </article>
  );
}
