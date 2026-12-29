'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CancelPlanButton({ id, until }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function cancel() {
    const when = until ? `Your listing stays up until ${until}.` : '';
    if (!window.confirm(`Cancel this plan? You won't be charged again. ${when}`)) return;
    setBusy(true);
    setError('');
    const res = await fetch('/api/subscription/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (data?.ok) router.refresh();
    else setError(data?.error || 'Something went wrong. Please try again.');
    setBusy(false);
  }

  return (
    <div>
      <button onClick={cancel} disabled={busy} className="px-2 py-2 text-sm font-medium text-slate-500 underline hover:text-slate-700">
        {busy ? 'Cancelling…' : 'Cancel plan'}
      </button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
