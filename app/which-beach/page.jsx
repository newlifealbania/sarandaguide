import Link from 'next/link';
import BeachQuiz from '../../components/BeachQuiz';

export const metadata = {
  title: 'Which Saranda Beach Is Right for You? Quick Quiz',
  description:
    'Ksamil, Mango Beach, Pulëbardha, Mirror Beach or Kakome? Answer three quick questions to find the best beach near Saranda for your day.'
};

export default function WhichBeachPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold text-slate-900">
        Which Saranda beach is right for you?
      </h1>
      <p className="mb-8 mt-3 text-lg text-slate-600">Three quick questions, one good beach.</p>
      <BeachQuiz />
      <p className="mt-8 text-slate-600">
        Planning the whole trip? Get the{' '}
        <Link href="/trip-planner" className="text-sea-700 underline">free trip planner</Link>.
      </p>
    </div>
  );
}
