import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createAdminClient } from '../../../lib/supabase/server';
import { settleOrder } from '../../../lib/payments';

export const metadata = {
  title: 'Your Guide',
  robots: { index: false, follow: false },
  referrer: 'no-referrer'
};
export const dynamic = 'force-dynamic';

export default async function MyGuidePage({ params }) {
  const { key } = await params;
  if (!/^[a-f0-9]{32}$/.test(key)) notFound();
  let { data: purchase } = await createAdminClient()
    .from('purchases')
    .select('status, paypal_order_id')
    .eq('download_key', key)
    .maybeSingle();
  if (!purchase) notFound();

  // Check again with PayPal in case the payment has cleared since the last visit
  if (['created', 'pending'].includes(purchase.status)) {
    purchase = (await settleOrder(purchase.paypal_order_id).catch(() => null)) || purchase;
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      {purchase.status === 'paid' ? (
        <>
          <h1 className="font-display text-4xl font-semibold text-slate-900">Your guide is ready</h1>
          <p className="mt-4 text-lg text-slate-600">
            Faleminderit! Thank you for buying Moving to Saranda.
          </p>
          <a href={`/api/guide/download?key=${key}`} className="btn-primary mt-8 w-full">
            Download the PDF
          </a>
          <p className="mt-6 text-slate-600">
            <strong>Save this page.</strong> You can come back to it to download the guide again. The
            link is also on your PayPal receipt. Please keep it to yourself.
          </p>
        </>
      ) : purchase.status === 'pending' ? (
        <>
          <h1 className="font-display text-4xl font-semibold text-slate-900">
            Your payment is being checked
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            PayPal hasn't finished processing it yet. Save this page and come back later: your
            download will appear here once the payment clears. There's no need to pay again.
          </p>
        </>
      ) : (
        <>
          <h1 className="font-display text-4xl font-semibold text-slate-900">
            This download isn't available
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            The payment wasn't completed, or it was refunded.{' '}
            <Link href="/moving-to-saranda" className="text-sea-700 underline">Go back to the guide</Link>.
          </p>
        </>
      )}
      <p className="mt-10 text-sm text-slate-500">
        Need help? <Link href="/contact" className="underline">Contact us</Link>.
      </p>
    </div>
  );
}
