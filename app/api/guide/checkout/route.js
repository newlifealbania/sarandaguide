import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createAdminClient } from '../../../../lib/supabase/server';
import { approvalLink, paypal, paypalKeysSet, paypalMode } from '../../../../lib/paypal';
import { GUIDE } from '../../../../lib/products';
import { SITE_NAME } from '../../../../lib/site';

// Starts a PayPal payment for the moving guide
export async function POST(request) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  if (!paypalKeysSet()) {
    return NextResponse.json({ error: 'Payments are not open yet. Please check back soon.' }, { status: 503 });
  }
  try {
    const db = createAdminClient();
    const { data: file } = await db.storage.from(GUIDE.bucket).createSignedUrl(GUIDE.file, 60);
    if (!file?.signedUrl) throw new Error('The guide file has not been uploaded');

    const key = crypto.randomBytes(16).toString('hex');
    const order = await paypal(
      'POST',
      '/v2/checkout/orders',
      {
        intent: 'CAPTURE',
        purchase_units: [
          {
            // Shown on the buyer's PayPal receipt, so they can always find their download
            description: `Moving to Saranda PDF: ${origin}/my-guide/${key}`.slice(0, 127),
            amount: { currency_code: 'EUR', value: GUIDE.price }
          }
        ],
        payment_source: {
          paypal: {
            experience_context: {
              brand_name: SITE_NAME,
              user_action: 'PAY_NOW',
              shipping_preference: 'NO_SHIPPING',
              return_url: `${origin}/api/guide/return`,
              cancel_url: `${origin}/moving-to-saranda`
            }
          }
        }
      },
      `guide-${key}`
    );
    const { error } = await db.from('purchases').insert({
      paypal_order_id: order.id,
      download_key: key,
      mode: paypalMode(),
      amount: GUIDE.price
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ url: approvalLink(order) });
  } catch (e) {
    console.error('Guide checkout failed:', e.message);
    return NextResponse.json(
      { error: 'We could not start the payment. Please try again, or contact us.' },
      { status: 502 }
    );
  }
}
