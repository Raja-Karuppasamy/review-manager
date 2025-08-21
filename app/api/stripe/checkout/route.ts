import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { auth } from '@clerk/nextjs';
import { prisma } from '@/lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

export async function POST() {
  const { userId, orgId } = auth();

  if (!userId || !orgId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const price = process.env.NEXT_PUBLIC_STRIPE_PRICE_MONTHLY!;
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price, quantity: 1 }],
    allow_promotion_codes: false,
    subscription_data: {
      trial_period_days: undefined,
    },
    success_url: `${process.env.APP_URL}/dashboard?success=1`,
    cancel_url: `${process.env.APP_URL}/dashboard/billing?canceled=1`,
    metadata: { orgId },
  });

  return NextResponse.json({ sessionId: session.id });
}
