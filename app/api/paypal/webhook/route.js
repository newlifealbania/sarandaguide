import { NextResponse } from 'next/server';
import { getPaypalSettings, paypal } from '../../../../lib/paypal';
import { settleOrder, syncCapture, syncSubscription } from '../../../../lib/payments';

// PayPal calls this when a payment or plan changes
export async function POST(request) {
  const raw = await request.text();
  const h = (name) => request.headers.get(name) || '';
  try {
    const { webhookId } = await getPaypalSettings();
    if (!webhookId || !h('paypal-transmission-sig')) {
      return NextResponse.json({ error: 'Not verified' }, { status: 400 });
    }
    const event = JSON.parse(raw);
    const fields = {
      auth_algo: h('paypal-auth-algo'),
      cert_url: h('paypal-cert-url'),
      transmission_id: h('paypal-transmission-id'),
      transmission_sig: h('paypal-transmission-sig'),
      transmission_time: h('paypal-transmission-time'),
      webhook_id: webhookId
    };
    // The event goes back exactly as it arrived, or the signature would not match
    const check = await paypal(
      'POST',
      '/v1/notifications/verify-webhook-signature',
      `${JSON.stringify(fields).slice(0, -1)},"webhook_event":${raw}}`
    );
    if (check.verification_status !== 'SUCCESS') {
      return NextResponse.json({ error: 'Not verified' }, { status: 400 });
    }

    const type = event.event_type || '';
    const res = event.resource || {};
    if (type === 'CHECKOUT.ORDER.APPROVED') await settleOrder(res.id);
    else if (type === 'PAYMENT.CAPTURE.REFUNDED' || type === 'PAYMENT.CAPTURE.REVERSED') {
      // Here the resource is the refund; its "up" link points at the original payment
      const up = res.links?.find((l) => l.rel === 'up')?.href?.match(/captures\/([A-Z0-9]+)/)?.[1];
      if (up) await syncCapture(up);
    } else if (type.startsWith('PAYMENT.CAPTURE.')) await syncCapture(res.id);
    else if (type.startsWith('BILLING.SUBSCRIPTION.')) await syncSubscription(res.id);
    else if (type === 'PAYMENT.SALE.COMPLETED' && res.billing_agreement_id) {
      await syncSubscription(res.billing_agreement_id);
    }
    return NextResponse.json({ received: true });
  } catch (e) {
    console.error('PayPal webhook failed:', e.message);
    // An error status makes PayPal try again later
    return NextResponse.json({ error: 'Try again' }, { status: 500 });
  }
}
