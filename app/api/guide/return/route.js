import { NextResponse } from 'next/server';
import { settleOrder } from '../../../../lib/payments';

// PayPal sends the buyer here after they approve the payment
export async function GET(request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get('token');
  let path = '/moving-to-saranda?payment=problem';
  if (orderId) {
    try {
      const purchase = await settleOrder(orderId);
      if (['paid', 'pending'].includes(purchase?.status)) path = `/my-guide/${purchase.download_key}`;
    } catch (e) {
      console.error('Guide payment not settled:', e.message);
    }
  }
  return NextResponse.redirect(new URL(path, process.env.NEXT_PUBLIC_SITE_URL || url.origin), 303);
}
