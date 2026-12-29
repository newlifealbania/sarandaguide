import Link from 'next/link';
import CostCalculator from '../../components/CostCalculator';
import { GUIDE } from '../../lib/products';

export const metadata = {
  title: { absolute: 'Cost of Living in Saranda, Albania: 2027 Calculator' },
  description:
    'What does it cost to live in Saranda, Albania? Work out your monthly budget for rent, food, bills and insurance, for one person or a couple.'
};

export default function CostPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold text-slate-900">
        Cost of living in Saranda
      </h1>
      <p className="mb-8 mt-3 max-w-2xl text-lg text-slate-600">
        Plan on roughly €775 to €1,375 a month for one person, or €1,085 to €2,030 for a couple. Use
        the calculator to work out your own number.
      </p>
      <CostCalculator />

      <div className="mt-12 max-w-2xl space-y-4 text-slate-700">
        <h2 className="font-display text-2xl font-semibold text-slate-900">Why rent changes everything</h2>
        <p>
          Saranda is a beach resort, so the same apartment can cost several times more in August than
          in January. The figures here are for a lease that covers all 12 months. Look for one between
          October and March, and get July and August in writing.
        </p>
        <h2 className="pt-4 font-display text-2xl font-semibold text-slate-900">Costs people forget</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Winter heating.</strong> Most homes use air conditioning or electric heaters. Allow €30 to €60 extra a month in the coldest months.</li>
          <li><strong>Health insurance.</strong> It varies most with age, so get a real quote.</li>
          <li><strong>Trips to Tirana.</strong> Many specialists and embassies are about five hours away.</li>
        </ul>
        <h2 className="pt-4 font-display text-2xl font-semibold text-slate-900">Where these numbers come from</h2>
        <p>
          They are our planning estimates, based on prices published in 2026 and last checked in
          December 2026. Published figures for Saranda disagree with each other, so try a month here
          before you decide.
        </p>
      </div>

      <section className="mt-12 rounded-3xl border border-sand-200 bg-sand-50 p-8">
        <h2 className="font-display text-2xl font-semibold text-slate-900">Ready to plan the move?</h2>
        <p className="mt-2 max-w-xl text-slate-700">
          The Moving to Saranda guide covers residency by passport, taxes, finding a home and your
          first three months, with worksheets to fill in.
        </p>
        <Link href="/moving-to-saranda" className="btn-primary mt-5">See the guide, {GUIDE.label}</Link>
      </section>
    </div>
  );
}
