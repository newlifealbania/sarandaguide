import Link from 'next/link';

export default function SuggestPlace() {
  return (
    <div className="mt-10 rounded-3xl border border-sand-200 bg-sand-50 p-8 text-center">
      <h2 className="font-display text-2xl font-semibold text-slate-900">Know a great place?</h2>
      <p className="mx-auto mt-2 max-w-lg text-slate-600">
        We're adding places one by one. Tell us your favorite, or list your own business.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href="/contact" className="btn-primary">Suggest a place</Link>
        <Link href="/pricing" className="btn-secondary">List your business</Link>
      </div>
    </div>
  );
}
