import { NextResponse } from 'next/server';
import { createClient } from '../../../../lib/supabase/server';
import { paypal } from '../../../../lib/paypal';
import { syncSubscription } from '../../../../lib/payments';

// Lets a business owner cancel their own plan
export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });

  const { id } = await request.json().catch(() => ({}));
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('paypal_subscription_id, user_id, status')
    .eq('id', id)
    .maybeSingle();
  if (!sub?.paypal_subscription_id || sub.user_id !== user.id || sub.status !== 'active') {
    return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
  }
  try {
    // Save the date they have paid up to before PayPal removes it
    await syncSubscription(sub.paypal_subscription_id);
    await paypal('POST', `/v1/billing/subscriptions/${sub.paypal_subscription_id}/cancel`, {
      reason: 'Cancelled by the customer'
    });
    await syncSubscription(sub.paypal_subscription_id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Cancel failed:', e.message);
    return NextResponse.json(
      { error: 'We could not cancel the plan. Try again, or cancel it in your PayPal account.' },
      { status: 502 }
    );
  }
}
