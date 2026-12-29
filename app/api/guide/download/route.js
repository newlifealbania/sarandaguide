import { NextResponse } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/server';
import { GUIDE } from '../../../../lib/products';

// Gives a paying buyer a link to the file that works for one minute
export async function GET(request) {
  const url = new URL(request.url);
  const key = url.searchParams.get('key') || '';
  const back = new URL('/moving-to-saranda', process.env.NEXT_PUBLIC_SITE_URL || url.origin);
  if (!/^[a-f0-9]{32}$/.test(key)) return NextResponse.redirect(back, 303);

  const db = createAdminClient();
  const { data: purchase } = await db
    .from('purchases')
    .select('status')
    .eq('download_key', key)
    .maybeSingle();
  if (purchase?.status !== 'paid') return NextResponse.redirect(back, 303);

  const { data } = await db.storage
    .from(GUIDE.bucket)
    .createSignedUrl(GUIDE.file, 60, { download: GUIDE.file });
  if (!data?.signedUrl) return new NextResponse('The file is unavailable. Please contact us.', { status: 503 });
  return NextResponse.redirect(data.signedUrl, { status: 303, headers: { 'Cache-Control': 'no-store' } });
}
