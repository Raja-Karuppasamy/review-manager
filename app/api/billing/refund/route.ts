// app/api/billing/refund/route.ts
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20" });

export async function POST(req: NextRequest) {
  const { orgId, reason } = await req.json();
  const sub = await prisma.subscription.findFirst({ where: { organizationId: orgId, status: "ACTIVE" }});
  if (!sub) return NextResponse.json({ error: "No active subscription" }, { status: 400 });

  // find last invoice
  const list = await stripe.invoices.list({ customer: sub.stripeCustomer, limit: 1 });
  const invoice = list.data[0];
  if (!invoice?.payment_intent) return NextResponse.json({ error: "No payment intent" }, { status: 400 });

  const pi = await stripe.paymentIntents.retrieve(invoice.payment_intent as string);
  // Refund full amount if within 30 days (enforce in UI or add check here)
  await stripe.refunds.create({ payment_intent: pi.id, reason: "requested_by_customer", metadata: { orgId, reason }});

  // Optionally cancel subscription
  await stripe.subscriptions.cancel(sub.stripeSubId);
  await prisma.subscription.update({ where: { id: sub.id }, data: { status: "CANCELED" }});
  return NextResponse.json({ ok: true });
}
