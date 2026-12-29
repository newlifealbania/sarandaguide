// Server only. Turns what PayPal says into access on the site.
// Nothing here trusts the browser or a webhook's contents: PayPal is always asked directly.
import { createAdminClient } from './supabase/server';
import { paypal, paypalMode } from './paypal';
import { GUIDE } from './products';

// ---------- Moving guide (one payment) ----------

function readOrder(order) {
  const unit = order.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  return { capture, email: order.payer?.email_address || null };
}

// Takes the payment if the buyer approved it, then records the result. Safe to call repeatedly.
export async function settleOrder(orderId) {
  const db = createAdminClient();
  const { data: purchase } = await db
    .from('purchases')
    .select('*')
    .eq('paypal_order_id', orderId)
    .eq('mode', paypalMode())
    .maybeSingle();
  if (!purchase) return null;
  if (['paid', 'refunded'].includes(purchase.status)) return purchase;

  let order = await paypal('GET', `/v2/checkout/orders/${encodeURIComponent(orderId)}`);
  if (order.status === 'APPROVED') {
    try {
      order = await paypal(
        'POST',
        `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
        {},
        `capture-${orderId}`
      );
    } catch (e) {
      if (e.issue !== 'ORDER_ALREADY_CAPTURED') throw e;
      order = await paypal('GET', `/v2/checkout/orders/${encodeURIComponent(orderId)}`);
    }
  }

  const { capture, email } = readOrder(order);
  if (!capture) return purchase;

  const rightAmount =
    capture.amount?.currency_code === 'EUR' && capture.amount?.value === GUIDE.price;
  const status =
    capture.status === 'COMPLETED' && rightAmount
      ? 'paid'
      : capture.status === 'PENDING'
        ? 'pending'
        : ['DECLINED', 'FAILED'].includes(capture.status)
          ? 'failed'
          : capture.status === 'REFUNDED'
            ? 'refunded'
            : purchase.status;

  const { data: updated, error } = await db
    .from('purchases')
    .update({
      status,
      buyer_email: email,
      paypal_capture_id: capture.id,
      ...(status === 'paid' && { paid_at: new Date().toISOString() })
    })
    .eq('id', purchase.id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return updated;
}

// A pending payment cleared, or a payment was refunded or reversed
export async function syncCapture(captureId) {
  const capture = await paypal('GET', `/v2/payments/captures/${encodeURIComponent(captureId)}`);
  const orderId = capture.supplementary_data?.related_ids?.order_id;
  if (orderId && ['COMPLETED', 'PENDING', 'DECLINED'].includes(capture.status)) {
    await settleOrder(orderId);
  }
  if (capture.status === 'REFUNDED') {
    const { error } = await createAdminClient()
      .from('purchases')
      .update({ status: 'refunded' })
      .eq('paypal_capture_id', capture.id);
    if (error) throw new Error(error.message);
  }
}

// ---------- Listing plans (monthly) ----------

const STATUS = {
  APPROVAL_PENDING: 'incomplete',
  APPROVED: 'incomplete',
  ACTIVE: 'active',
  SUSPENDED: 'unpaid',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired'
};

export async function syncSubscription(subscriptionId) {
  const db = createAdminClient();
  const { data: row } = await db
    .from('subscriptions')
    .select('*')
    .eq('paypal_subscription_id', subscriptionId)
    .maybeSingle();
  if (!row) return null;

  const sub = await paypal('GET', `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`);
  let status = STATUS[sub.status] || row.status;
  // PayPal drops the next billing date on cancel, so keep the last one: it is what they paid up to
  const periodEnd = sub.billing_info?.next_billing_time || row.current_period_end;
  if (status === 'cancelled' && (!periodEnd || new Date(periodEnd) <= new Date())) status = 'expired';

  const { error } = await db
    .from('subscriptions')
    .update({ status, current_period_end: periodEnd })
    .eq('id', row.id);
  if (error) throw new Error(error.message);
  await applyToListing(db, { ...row, status });
  return { ...row, status };
}

async function applyToListing(db, sub) {
  if (!sub.listing_id) return;
  if (['active', 'cancelled'].includes(sub.status)) {
    const { data: listing } = await db
      .from('listings')
      .select('status')
      .eq('id', sub.listing_id)
      .maybeSingle();
    await db
      .from('listings')
      .update({
        featured: sub.plan === 'featured',
        // Someone who comes back after lapsing goes into the approval queue again
        ...(sub.status === 'active' && listing?.status === 'archived' && { status: 'pending' })
      })
      .eq('id', sub.listing_id);
  } else if (['expired', 'unpaid'].includes(sub.status)) {
    // Leave the listing alone if another plan is still paying for it
    const { data: others } = await db
      .from('subscriptions')
      .select('id')
      .eq('listing_id', sub.listing_id)
      .in('status', ['active', 'cancelled'])
      .neq('id', sub.id);
    if (!others?.length) {
      await db
        .from('listings')
        .update({ featured: false, status: 'archived' })
        .eq('id', sub.listing_id);
    }
  }
}

// Runs daily: ends cancelled plans once the time they paid for is over
export async function expireLapsedSubscriptions() {
  const db = createAdminClient();
  const { data: due } = await db
    .from('subscriptions')
    .select('*')
    .eq('status', 'cancelled')
    .lte('current_period_end', new Date().toISOString());
  for (const row of due || []) {
    await db.from('subscriptions').update({ status: 'expired' }).eq('id', row.id);
    await applyToListing(db, { ...row, status: 'expired' });
  }
  return due?.length || 0;
}
