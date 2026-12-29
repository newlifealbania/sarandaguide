import Link from 'next/link';

export const metadata = {
  title: 'Free Saranda Trip Planner & Budget Spreadsheet',
  description:
    'Download a free Saranda trip planner: 3, 5 and 7-day itineraries, checklists, fill-in day pages and a trip budget spreadsheet. No email needed.'
};

const pages = [
  { src: '/images/trip-planner-01.jpg', alt: 'Cover of the Saranda Trip Planner' },
  { src: '/images/trip-planner-06.jpg', alt: 'The 3-day itinerary page' },
  { src: '/images/trip-planner-12.jpg', alt: 'Fill-in pages for each day of your trip' }
];

export default function TripPlannerPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold text-slate-900">
        Free Saranda trip planner
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Plan your days, bookings and budget in one place. Both files are free, and you don't need
        to give an email address.
      </p>

      <div className="mt-8 grid grid-cols-3 gap-3 md:gap-6">
        {pages.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.src} src={p.src} alt={p.alt} width="496" height="702" className="w-full rounded-lg border border-slate-200 shadow-sm" />
        ))}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="card flex flex-col p-6">
          <h2 className="font-display text-2xl font-semibold text-slate-900">Trip planner</h2>
          <p className="mt-1 text-sm text-slate-500">PDF, 18 pages. Type into it or print it.</p>
          <ul className="mb-6 mt-4 list-disc space-y-2 pl-5 text-slate-700">
            <li>3, 5 and 7-day itineraries</li>
            <li>A countdown checklist and packing list</li>
            <li>Pages for bookings and your own days</li>
            <li>Buses, ferries and guide prices</li>
            <li>Useful Albanian phrases</li>
          </ul>
          <a href="/downloads/Saranda-Trip-Planner.pdf" download className="btn-primary mt-auto">
            Download the planner
          </a>
        </section>
        <section className="card flex flex-col p-6">
          <h2 className="font-display text-2xl font-semibold text-slate-900">Trip budget</h2>
          <p className="mt-1 text-sm text-slate-500">
            Spreadsheet for Excel, Google Sheets or Numbers.
          </p>
          <ul className="mb-6 mt-4 list-disc space-y-2 pl-5 text-slate-700">
            <li>Starts with typical Saranda prices</li>
            <li>Adjusts to your travelers and nights</li>
            <li>A spending log in euros or lek</li>
            <li>Shows what you have left as you go</li>
          </ul>
          <a href="/downloads/Saranda-Trip-Budget.xlsx" download className="btn-primary mt-auto">
            Download the budget
          </a>
        </section>
      </div>

      <p className="mt-10 text-slate-600">
        Still deciding what to do? Read about the{' '}
        <Link href="/blog/things-to-do-in-saranda" className="text-sea-700 underline">best things to do</Link>,{' '}
        <Link href="/blog/best-beaches-in-saranda" className="text-sea-700 underline">the beaches</Link> and{' '}
        <Link href="/blog/best-time-to-visit-saranda" className="text-sea-700 underline">when to visit</Link>.
      </p>
    </div>
  );
}
