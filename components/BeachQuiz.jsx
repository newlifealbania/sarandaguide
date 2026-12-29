'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { pickBeach, questions, wish } from '../lib/beaches';

export default function BeachQuiz() {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const heading = useRef(null);
  const moved = useRef(false);

  // Move to the new question, so keyboard and screen reader users follow along
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  const go = (n) => {
    moved.current = true;
    setStep(n);
  };
  const title = 'font-display text-2xl font-semibold text-slate-900 focus:outline-none md:text-3xl';

  if (step < questions.length) {
    const q = questions[step];
    return (
      <div className="card p-6 md:p-8">
        <p className="text-sm text-slate-500">Question {step + 1} of {questions.length}</p>
        <h2 ref={heading} tabIndex={-1} className={`mt-1 ${title}`}>{q.text}</h2>
        <div className="mt-6 grid gap-3">
          {q.options.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setAnswers({ ...answers, [q.id]: value });
                go(step + 1);
              }}
              className={`rounded-xl border px-5 py-4 text-left text-lg font-medium text-slate-800 hover:border-sea-600 hover:bg-sea-50 ${
                answers[q.id] === value ? 'border-sea-600 bg-sea-50' : 'border-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {step > 0 && (
          <button type="button" onClick={() => go(step - 1)} className="mt-5 py-2 font-medium text-sea-700 underline">
            Back
          </button>
        )}
      </div>
    );
  }

  const { best, other, compromise } = pickBeach(answers);
  return (
    <div className="card p-6 md:p-8">
      <p className="text-sm text-slate-500">{compromise ? 'The best you can reach that way is' : 'Your beach is'}</p>
      <h2 ref={heading} tabIndex={-1} className={`mt-1 ${title} !text-4xl`}>{best.name}</h2>
      <p className="mt-4 text-lg text-slate-700">{best.why}</p>
      <dl className="mt-5 space-y-3 text-slate-700">
        <div><dt className="font-semibold text-slate-900">Getting there</dt><dd>{best.travel}</dd></div>
        <div><dt className="font-semibold text-slate-900">Good to know</dt><dd>{best.know}</dd></div>
      </dl>
      <p className="mt-6 rounded-xl bg-sand-50 p-4 text-slate-700">
        <strong>
          {compromise ? `For ${wish(answers.want)}, try ${other.name} instead.` : `Another one for you: ${other.name}.`}
        </strong>{' '}
        {other.why} {other.travel}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/blog/best-beaches-in-saranda" className="btn-primary">Compare all the beaches</Link>
        <button type="button" onClick={() => { setAnswers({}); go(0); }} className="btn-secondary">Start again</button>
      </div>
    </div>
  );
}
