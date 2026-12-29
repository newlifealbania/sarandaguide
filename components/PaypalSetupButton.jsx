'use client';
import { useState, useTransition } from 'react';
import { setUpPaypal } from '../app/admin/payments/actions';

export default function PaypalSetupButton() {
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  return (
    <div>
      <button
        disabled={pending}
        onClick={() => start(async () => setError((await setUpPaypal())?.error || ''))}
        className="btn-primary"
      >
        {pending ? 'Setting up…' : 'Set up PayPal'}
      </button>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">PayPal setup stopped: {error}</p>}
    </div>
  );
}
