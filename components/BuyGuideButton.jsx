'use client';
import { useState } from 'react';

export default function BuyGuideButton({ label }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function buy() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/guide/checkout', { method: 'POST' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error || 'Something went wrong. Please try again.');
    } catch {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  }

  return (
    <div>
      <button onClick={buy} disabled={loading} className="btn-primary w-full">
        {loading ? 'Opening PayPal…' : label}
      </button>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  );
}
