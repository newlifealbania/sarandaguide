import Link from 'next/link';
import BuyGuideButton from '../../components/BuyGuideButton';
import { GUIDE } from '../../lib/products';

export const metadata = {
  title: 'Moving to Saranda, Albania: The Complete Guide',
  description:
    'Moving to Saranda? A 25-page guide to residency, taxes, monthly costs, renting, buying and healthcare, for Americans, UK and EU citizens and retirees.'
};
export const dynamic = 'force-dynamic';

const covers = [
  ['Your right to stay', 'Separate pages for Americans, UK citizens and EU citizens, including rules that changed in 2025.'],
  ['Remote work and retirement', 'The digital nomad and pensioner permits: money, documents and fees.'],
  ['What it really costs', 'Monthly budgets for one person and for a couple, and the costs people forget.'],
  ['Finding a home', 'Areas compared, what to settle in the lease, and a viewing checklist.'],
  ['Daily life', 'Healthcare, banks, winter damp, power cuts, driving and pets.'],
  ['Your plan', 'A timeline from a year before to your first three months, with worksheets to fill in.']
];

export default async function MovingGuidePage({ searchParams }) {
  const problem = (await searchParams)?.payment === 'problem';
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      {problem && (
        <p role="alert" className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-slate-800">
          We couldn't confirm your payment. If PayPal shows that you paid,{' '}
          <Link href="/contact" className="underline">contact us</Link> with your PayPal receipt and
          we'll sort it out. Please don't pay twice.
        </p>
      )}
      <div className="grid items-start gap-8 md:grid-cols-[1fr_320px] md:gap-x-10">
        <div>
          <h1 className="font-display text-4xl font-semibold text-slate-900">
            Moving to Saranda: the complete guide
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Go from “could I live there?” to a signed lease and the right paperwork, with one clear
            guide written for Saranda.
          </p>
        </div>
        <aside className="card p-6 md:sticky md:top-24 md:col-start-2 md:row-span-2 md:row-start-1">
          <p className="text-4xl font-bold text-slate-900">{GUIDE.label}</p>
          <p className="mt-1 text-sm text-slate-500">One payment. PDF, 25 pages.</p>
          <div className="mt-5">
            <BuyGuideButton label="Buy the guide" />
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Pay with PayPal. You can download the PDF as soon as your payment goes through, and the
            link is also on your PayPal receipt.
          </p>
        </aside>
        <div>
          <div className="grid grid-cols-3 gap-3">
            {[
              ['01', 'Cover of the Moving to Saranda guide'],
              ['11', 'The page of monthly living costs'],
              ['14', 'The apartment viewing checklist']
            ].map(([n, alt]) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={n} src={`/images/moving-guide-${n}.jpg`} alt={alt} width="496" height="702" className="w-full rounded-lg border border-slate-200 shadow-sm" />
            ))}
          </div>
          <h2 className="mt-12 font-display text-2xl font-semibold text-slate-900">What's inside</h2>
          <dl className="mt-4 grid gap-6 sm:grid-cols-2">
            {covers.map(([t, d]) => (
              <div key={t}>
                <dt className="font-semibold text-slate-900">{t}</dt>
                <dd className="mt-1 text-slate-600">{d}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-12 font-display text-2xl font-semibold text-slate-900">Good to know</h2>
          <p className="mt-3 text-slate-600">
            The rules and prices were checked in December 2026, and the guide lists the official
            pages to confirm them. It is general information, not legal, tax or medical advice.
          </p>
          <p className="mt-3 text-slate-600">
            Want a quick budget first? Try the free{' '}
            <Link href="/cost-of-living-in-saranda" className="text-sea-700 underline">cost of living calculator</Link>.
          </p>
          <p className="mt-3 text-slate-600">
            Only visiting? The{' '}
            <Link href="/trip-planner" className="text-sea-700 underline">trip planner</Link> is free.
          </p>
        </div>
      </div>
    </div>
  );
}
