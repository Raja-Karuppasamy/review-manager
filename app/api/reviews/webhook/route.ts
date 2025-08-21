import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { classifyAndStore } from '@/lib/workflows/classify';
import { autoRespond } from '@/lib/workflows/autorespond';
import { maybeEscalate } from '@/lib/workflows/escalate';
import { normalizeGoogleReview } from '@/lib/providers/google';

export async function POST(req: NextRequest) {
  const raw = await req.json();
  const provider = (raw.provider || req.headers.get('x-provider') || 'GOOGLE').toUpperCase();

  let norm;
  if (provider === 'GOOGLE') {
    norm = normalizeGoogleReview(raw);
  } else {
    norm = {
      provider,
      externalId: raw.id,
      rating: raw.rating,
      title: raw.title ?? null,
      content: raw.text ?? raw.content,
      authorName: raw.author ?? null,
      createdAt: new Date(raw.createdAt ?? Date.now()),
      locationExternalId: raw.locationId ?? null,
      metadata: raw,
    };
  }

  const orgId = req.headers.get('x-org-id');
  if (!orgId) return NextResponse.json({ error: 'Missing x-org-id' }, { status: 400 });

  const review = await prisma.review.upsert({
    where: { externalId: norm.externalId },
    update: {
      content: norm.content,
      rating: norm.rating,
      metadata: norm.metadata,
    },
    create: {
      organizationId: orgId,
      provider: norm.provider,
      externalId: norm.externalId,
      rating: norm.rating,
      title: norm.title,
      content: norm.content,
      authorName: norm.authorName,
      createdAt: norm.createdAt,
      status: 'PENDING',
      metadata: norm.metadata,
    },
  });

  setImmediate(async () => {
    await classifyAndStore(review.id);
    await maybeEscalate(review.id);
    await autoRespond(review.id);
  });

  return NextResponse.json({ ok: true });
}
