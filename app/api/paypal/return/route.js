import { NextResponse } from 'next/server';
import { syncSubscription } from '../../../../lib/payments';

// PayPal sends the business owner here after they approve a plan
export async function GET(request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('subscription_id');
  let result = 'processing';
  if (id) {
    try {
      if ((await syncSubscription(id))?.status === 'active') result = 'active';
    } catch (e) {
      console.error('Subscription not synced:', e.message);
    }
  }
  return NextResponse.redirect(
    new URL(`/dashboard?plan=${result}`, process.env.NEXT_PUBLIC_SITE_URL || url.origin),
    303
  );
}
