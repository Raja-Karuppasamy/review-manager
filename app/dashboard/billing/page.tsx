'use client';

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function BillingPage() {
  const [loading, setLoading] = useState(false);

  const onSubscribe = async () => {
    setLoading(true);
    const res = await fetch('/api/stripe/checkout', { method: 'POST' });
    const { sessionId } = await res.json();
    const stripe = await stripePromise;
    await stripe?.redirectToCheckout({ sessionId });
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Pricing</h1>
      <div className="rounded border p-4">
        <p className="text-lg font-medium">Pro — $99/month</p>
        <ul className="text-sm mt-2 space-y-1">
          <li>Unlimited review sources</li>
          <li>Automated replies with human-touch</li>
          <li>Escalation queue for serious complaints</li>
          <li>Role-based access for team</li>
        </ul>
        <p className="text-xs mt-3 italic">
          No free trial. 30-day money-back guarantee. Cancel anytime; refund within 30 days of first payment if not satisfied.
        </p>
        <button
          onClick={onSubscribe}
          disabled={loading}
          className="mt-4 px-4 py-2 bg-black text-white rounded"
        >
          {loading ? 'Redirecting...' : 'Subscribe'}
        </button>
      </div>
    </div>
  );
}
