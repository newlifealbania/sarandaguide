import { NextResponse } from 'next/server';
import { createAdminClient, createClient } from '../../../lib/supabase/server';
import { approvalLink, getPaypalSettings, paypal, paypalKeysSet } from '../../../lib/paypal';
import { SITE_NAME } from '../../../lib/site';

// Starts a monthly PayPal subscription for a listing
export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const plan = body.plan === 'featured' ? 'featured' : 'standard';

  const { data: listing } = await supabase
    .from('listings')
    .select('id, owner_id')
    .eq('id', body.listingId)
    .maybeSingle();
  if (!listing || listing.owner_id !== user.id) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
  }

  const notOpen = NextResponse.json(
    { error: 'Payments are not open yet. Please contact us to list your business.' },
    { status: 503 }
  );
  if (!paypalKeysSet()) return notOpen;

  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  try {
    const db = createAdminClient();
    const { data: active } = await db
      .from('subscriptions')
      .select('id')
      .eq('listing_id', listing.id)
      .eq('status', 'active');
    if (active?.length) {
      return NextResponse.json({ error: 'This listing already has an active plan.' }, { status: 409 });
    }

    const planId = (await getPaypalSettings()).plans?.[plan];
    if (!planId) return notOpen;

    const sub = await paypal('POST', '/v1/billing/subscriptions', {
      plan_id: planId,
      custom_id: listing.id,
      application_context: {
        brand_name: SITE_NAME,
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE_NOW',
        return_url: `${origin}/api/paypal/return`,
        cancel_url: `${origin}/dashboard/subscribe/${listing.id}?plan=${plan}`
      }
    });
    const { error } = await db.from('subscriptions').insert({
      user_id: user.id,
      listing_id: listing.id,
      paypal_subscription_id: sub.id,
      plan,
      status: 'incomplete'
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ url: approvalLink(sub) });
  } catch (e) {
    console.error('Plan checkout failed:', e.message);
    return NextResponse.json(
      { error: 'We could not start the payment. Please try again, or contact us.' },
      { status: 502 }
    );
  }
}
