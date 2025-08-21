import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

export async function POST(req: NextRequest) {
  const sig = req.headers.get('stripe-signature')!;
  const raw = await req.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const subId = session.subscription as string;
    const custId = session.customer as string;
    const orgId = session.metadata?.orgId!;
    const sub = await stripe.subscriptions.retrieve(subId);

    await prisma.subscription.upsert({
      where: { stripeSubId: sub.id },
      update: {
        status: 'ACTIVE',
        stripeCustomer: custId,
        plan: sub.items.data[0].price.nickname ?? 'Pro',
        unitAmount: sub.items.data.price.unit_amount ?? 9900,
        currency: sub.currency,
      },
      create: {
        organizationId: orgId,
        stripeSubId: sub.id,
        stripeCustomer: custId,
        status: 'ACTIVE',
        plan: sub.items.data.price.nickname ?? 'Pro',
        unitAmount: sub.items.data.price.unit_amount ?? 9900,
        currency: sub.currency,
      },
    });
  }

  if (
    event.type === 'customer.subscription.updated' ||
    event.type === 'customer.subscription.deleted'
  ) {
    const sub = event.data.object as Stripe.Subscription;

    await prisma.subscription.update({
      where: { stripeSubId: sub.id },
      data: { status: sub.status.toUpperCase() as any },
    });
  }

  return NextResponse.json({ received: true });
}
