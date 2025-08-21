import { prisma } from '../db';
import { draftReply } from '../ai';
import { enqueuePostReply } from './postReply';

export async function autoRespond(reviewId: string) {
  const review = await prisma.review.findUnique({ where: { id: reviewId }, include: { organization: true } });
  if (!review) return;

  const positive = (review.rating ?? 0) >= 4 || review.sentiment === 'POSITIVE';
  const negative = (review.rating ?? 3) <= 2 || review.sentiment === 'NEGATIVE';

  if ((review.content || '').length < 4) {
    await prisma.review.update({ where: { id: reviewId }, data: { replyState: 'SKIPPED' } });
    return;
  }

  const businessName = review.organization.name;
  let text: string | undefined;

  if (positive) {
    text = await draftReply({
      businessName,
      reviewText: review.content,
      sentiment: 'POSITIVE',
      severity: review.severity ?? 'LOW',
      rating: review.rating ?? undefined,
      humanTouch: true,
    });
  } else if (negative) {
    text = await draftReply({
      businessName,
      reviewText: review.content,
      sentiment: 'NEGATIVE',
      severity: review.severity ?? 'MEDIUM',
      rating: review.rating ?? undefined,
      humanTouch: true,
    });
  } else {
    text = await draftReply({
      businessName,
      reviewText: review.content,
      sentiment: 'NEUTRAL',
      severity: review.severity ?? 'LOW',
      rating: review.rating ?? undefined,
      humanTouch: true,
    });
  }

  if (!text) return;

  const reply = await prisma.reply.create({
    data: {
      reviewId: review.id,
      organizationId: review.organizationId,
      channel: review.provider,
      content: text,
      status: 'QUEUED',
    },
  });

  await enqueuePostReply(reply.id);
}
