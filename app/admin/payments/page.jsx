import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createAdminClient, createClient } from '../../../lib/supabase/server';
import { getPaypalSettings, paypalKeysSet, paypalMode } from '../../../lib/paypal';
import { GUIDE } from '../../../lib/products';
import PaypalSetupButton from '../../../components/PaypalSetupButton';

export const metadata = { title: 'Payments' };
export const dynamic = 'force-dynamic';

export default async function PaymentsPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in?next=/admin/payments');
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') redirect('/dashboard');

  const serverKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  let tables = false;
  let file = false;
  let settings = {};
  let sales = [];
  if (serverKey) {
    const db = createAdminClient();
    const res = await db
      .from('purchases')
      .select('id, buyer_email, amount, status, mode, created_at')
      .neq('status', 'created')
      .order('created_at', { ascending: false })
      .limit(50);
    tables = !res.error;
    sales = res.data || [];
    if (tables) {
      settings = await getPaypalSettings();
      const { data } = await db.storage.from(GUIDE.bucket).createSignedUrl(GUIDE.file, 60);
      file = Boolean(data?.signedUrl);
    }
  }
  const keys = paypalKeysSet();
  const connected = Boolean(settings.webhookId && settings.plans?.standard && settings.plans?.featured);
  const ready = serverKey && tables && file && keys && connected;

  const steps = [
    [serverKey, 'Supabase server key', 'Add SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy.'],
    [tables, 'Payment tables', 'Run paypal.sql in the Supabase SQL Editor.'],
    [file, 'Moving guide uploaded', `In Supabase, open Storage > ${GUIDE.bucket} and upload the file named exactly ${GUIDE.file}.`],
    [keys, 'PayPal keys', 'Add PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET and PAYPAL_ENV in Vercel, then redeploy.'],
    [connected, 'PayPal plans and notifications', 'Press the button below once the other steps are done.']
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-slate-900">Payments</h1>
        <Link href="/admin" className="text-sm text-sea-700 hover:underline">← Admin panel</Link>
      </div>
      <p className="mt-3 text-slate-600">
        {ready
          ? paypalMode() === 'live'
            ? 'Payments are on. Customers pay real money.'
            : 'Test mode is on. No real money moves until PAYPAL_ENV is set to live.'
          : 'Finish the steps below to start taking payments.'}
      </p>

      <ul className="card mt-6 divide-y divide-slate-100">
        {steps.map(([ok, name, todo]) => (
          <li key={name} className="flex gap-4 p-4">
            <span className={`w-16 shrink-0 text-sm font-semibold ${ok ? 'text-green-700' : 'text-amber-700'}`}>
              {ok ? 'Done' : 'To do'}
            </span>
            <div>
              <p className="font-medium text-slate-900">{name}</p>
              {!ok && <p className="mt-1 text-sm text-slate-600">{todo}</p>}
            </div>
          </li>
        ))}
      </ul>
      {serverKey && tables && keys && !connected && (
        <div className="mt-6">
          <PaypalSetupButton />
        </div>
      )}

      <h2 className="mt-12 font-display text-xl font-semibold text-slate-900">Moving guide sales</h2>
      {sales.length ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 pr-4 font-medium">Buyer</th>
                <th className="py-2 pr-4 font-medium">Amount</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4">{new Date(s.created_at).toLocaleDateString('en-GB')}</td>
                  <td className="py-2 pr-4">{s.buyer_email || 'Unknown'}</td>
                  <td className="py-2 pr-4">€{Number(s.amount).toFixed(2)}</td>
                  <td className="py-2">
                    {s.status}
                    {s.mode === 'sandbox' && ' (test)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">No sales yet.</p>
      )}
      <p className="mt-6 text-sm text-slate-500">
        If a sale says “pending”, open PayPal and accept the payment there. To refund someone, use
        the Refund button in PayPal. Their download stops working by itself.
      </p>
    </div>
  );
}
