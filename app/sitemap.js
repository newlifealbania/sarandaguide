import { createClient } from '../lib/supabase/server';
import { SITE_URL as base } from '../lib/site';
import { mergeGuides } from '../lib/guides';

export default async function sitemap() {
  const supabase = await createClient();

  const [{ data: listings }, { data: categories }, { data: posts }] = await Promise.all([
    supabase.from('listings').select('slug, updated_at, category_id').eq('status', 'published'),
    supabase.from('categories').select('id, slug'),
    supabase.from('posts').select('slug, created_at').eq('published', true)
  ]);

  // Empty categories stay out until they have a listing
  const filled = new Set((listings || []).map((l) => l.category_id));

  const staticPages = [
    '', '/listings', '/categories', '/blog', '/trip-planner', '/moving-to-saranda', '/which-beach', '/cost-of-living-in-saranda', '/pricing', '/map',
    '/itineraries', '/itineraries/3-days-in-saranda', '/itineraries/7-days-in-saranda',
    '/contact', '/privacy', '/disclaimer', '/photo-credits'
  ].map((path) => ({ url: `${base}${path}`, changeFrequency: 'weekly', priority: path === '' ? 1 : 0.7 }));

  return [
    ...staticPages,
    ...(listings || []).map((l) => ({
      url: `${base}/listing/${l.slug}`,
      lastModified: l.updated_at,
      changeFrequency: 'weekly',
      priority: 0.8
    })),
    ...(categories || []).filter((c) => filled.has(c.id)).map((c) => ({
      url: `${base}/category/${c.slug}`,
      changeFrequency: 'weekly',
      priority: 0.8
    })),
    ...mergeGuides(posts).map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: p.updated_at || p.created_at,
      changeFrequency: 'monthly',
      priority: 0.8
    }))
  ];
}
