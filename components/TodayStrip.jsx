import Link from 'next/link';
import { getToday } from '../lib/today';

// Leaves nothing behind if the weather service can't be reached
export default async function TodayStrip() {
  const t = await getToday();
  if (!t) return null;
  return (
    <section aria-label="Saranda today" className="bg-sea-900 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 lg:flex-row lg:items-center lg:justify-between">
        <dl className="grid grid-cols-3 gap-4 sm:flex sm:gap-10">
          <div>
            <dt className="text-sm text-sea-200">{t.sky || 'Now'}</dt>
            <dd className="text-2xl font-semibold">{t.temp}°C</dd>
          </div>
          <div>
            <dt className="text-sm text-sea-200">Usual sea</dt>
            <dd className="text-2xl font-semibold">{t.sea}°C</dd>
          </div>
          <div>
            <dt className="text-sm text-sea-200">Sunset</dt>
            <dd className="text-2xl font-semibold">{t.sunset}</dd>
          </div>
        </dl>
        <div className="lg:text-right">
          <p>
            <strong>{t.when}:</strong> {t.tip.text}{' '}
            <Link href={t.tip.href} className="whitespace-nowrap font-semibold text-sand-300 underline">
              {t.tip.link}
            </Link>
          </p>
          <p className="mt-1 text-xs text-sea-200">
            Forecast: <a href="https://www.met.no/en" className="underline">MET Norway</a>. Sea is the monthly average.
          </p>
        </div>
      </div>
    </section>
  );
}
