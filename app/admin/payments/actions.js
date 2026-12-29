'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '../../../lib/supabase/server';
import { getPaypalSettings, paypal, savePaypalSettings } from '../../../lib/paypal';
import { PLANS } from '../../../lib/products';
import { SITE_NAME, SITE_URL } from '../../../lib/site';

const EVENTS = [
  'CHECKOUT.ORDER.APPROVED',
  'PAYMENT.CAPTURE.COMPLETED',
  'PAYMENT.CAPTURE.PENDING',
  'PAYMENT.CAPTURE.DENIED',
  'PAYMENT.CAPTURE.REFUNDED',
  'PAYMENT.CAPTURE.REVERSED',
  'PAYMENT.SALE.COMPLETED',
  'BILLING.SUBSCRIPTION.ACTIVATED',
  'BILLING.SUBSCRIPTION.UPDATED',
  'BILLING.SUBSCRIPTION.CANCELLED',
  'BILLING.SUBSCRIPTION.SUSPENDED',
  'BILLING.SUBSCRIPTION.EXPIRED'
];

// Creates the two monthly plans and the notification address in PayPal.
// Anything that already exists is kept, so pressing the button twice is fine.
export async function setUpPaypal() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from('profiles').select('role').eq('id', user.id).single()
    : {};
  if (profile?.role !== 'admin') return { error: 'You need to be signed in as the admin.' };

  try {
    const s = await getPaypalSettings();
    if (!s.productId) {
      s.productId = (
        await paypal('POST', '/v1/catalogs/products', {
          name: `${SITE_NAME} business listing`,
          type: 'SERVICE'
        })
      ).id;
      await savePaypalSettings(s);
    }
    s.plans = s.plans || {};
    for (const [id, plan] of Object.entries(PLANS)) {
      if (s.plans[id]) continue;
      s.plans[id] = (
        await paypal('POST', '/v1/billing/plans', {
          product_id: s.productId,
          name: plan.name,
          status: 'ACTIVE',
          billing_cycles: [
            {
              frequency: { interval_unit: 'MONTH', interval_count: 1 },
              tenure_type: 'REGULAR',
              sequence: 1,
              total_cycles: 0,
              pricing_scheme: { fixed_price: { value: plan.price, currency_code: 'EUR' } }
            }
          ],
          payment_preferences: { auto_bill_outstanding: true, payment_failure_threshold: 2 }
        })
      ).id;
      await savePaypalSettings(s);
    }
    if (!s.webhookId) {
      const url = `${SITE_URL}/api/paypal/webhook`;
      const existing = (await paypal('GET', '/v1/notifications/webhooks')).webhooks?.find((w) => w.url === url);
      s.webhookId =
        existing?.id ||
        (
          await paypal('POST', '/v1/notifications/webhooks', {
            url,
            event_types: EVENTS.map((name) => ({ name }))
          })
        ).id;
      await savePaypalSettings(s);
    }
    revalidatePath('/admin/payments');
    return { ok: true };
  } catch (e) {
    return { error: e.message };
  }
}
