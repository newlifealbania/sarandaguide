'use client';
import { useState } from 'react';
import { costs, estimate } from '../lib/living-costs';

const STYLES = [[0, 'Careful'], [0.5, 'In between'], [1, 'Comfortable']];
const euro = (n) => `€${n.toLocaleString('en-US')}`;

function Choice({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="font-semibold text-slate-900">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label
            key={v}
            className="cursor-pointer rounded-full border border-slate-300 px-5 py-2.5 font-medium text-slate-700 has-[:checked]:border-sea-600 has-[:checked]:bg-sea-600 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sea-600 has-[:focus-visible]:ring-offset-2"
          >
            <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function CostCalculator() {
  const [people, setPeople] = useState(1);
  const [style, setStyle] = useState(0.5);
  const [rent, setRent] = useState(450);
  const { rows, total } = estimate(people, rent, style);
  const [low, high] = costs[people].rent;

  return (
    <div className="card grid gap-8 p-6 md:grid-cols-2 md:p-8">
      <div className="space-y-7">
        <Choice legend="Who is moving?" name="people" value={people} onChange={setPeople} options={[[1, 'Just me'], [2, 'A couple']]} />
        <Choice legend="How do you like to live?" name="style" value={style} onChange={setStyle} options={STYLES} />
        <div>
          <label htmlFor="rent" className="font-semibold text-slate-900">
            Monthly rent: {euro(rent)}
          </label>
          <input
            id="rent" type="range" min="250" max="1000" step="25" value={rent}
            onChange={(e) => setRent(Number(e.target.value))}
            aria-valuetext={`${rent} euros`}
            className="mt-3 h-6 w-full accent-sea-600"
          />
          <p className="mt-1 text-sm text-slate-600">
            A year-round lease is often {euro(low)} to {euro(high)}
            {people === 1 ? ' for one bedroom' : ' for one or two bedrooms'}. Summer rentals cost far more.
          </p>
        </div>
      </div>
      <div className="rounded-2xl bg-sea-50 p-6">
        <div aria-live="polite">
          <p className="text-slate-700">Your estimate</p>
          <p className="text-4xl font-bold text-slate-900">
            {euro(total)}<span className="text-lg font-normal text-slate-600"> a month</span>
          </p>
        </div>
        <dl className="mt-5 divide-y divide-sea-200 text-slate-700">
          {[['Rent', rent], ...rows].map(([name, n]) => (
            <div key={name} className="flex justify-between gap-4 py-2">
              <dt>{name}</dt>
              <dd className="font-medium tabular-nums">{euro(n)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-slate-600">
          Six months of savings would be about {euro(total * 6)}. Taxes, flights and moving costs
          aren't included.
        </p>
      </div>
    </div>
  );
}
