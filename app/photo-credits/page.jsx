import { PHOTO_CREDITS } from '../../lib/photos';

export const metadata = {
  title: 'Photo Credits',
  description: 'Photographers and licenses for the Wikimedia Commons photos used on SarandaGuide.com.'
};

export default function PhotoCreditsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold text-slate-900">Photo credits</h1>
      <p className="mt-4 leading-relaxed text-slate-700">
        Thank you to the photographers who share their pictures on Wikimedia Commons. We cropped and
        resized these photos. Our versions are available under the same license as each original.
      </p>
      <ul className="mt-8 space-y-6">
        {PHOTO_CREDITS.map((p) => (
          <li key={p.image} className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt="" width="720" height="405" loading="lazy" className="w-32 shrink-0 rounded-lg" />
            <div className="text-sm text-slate-600">
              <p className="font-semibold text-slate-900">{p.title}</p>
              <p className="mt-1">Photo by {p.author}</p>
              <p className="mt-1">
                <a href={p.source} className="text-sea-700 underline">Original photo</a>
                {' · '}
                <a href={p.license.url} rel="license" className="text-sea-700 underline">{p.license.name}</a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
