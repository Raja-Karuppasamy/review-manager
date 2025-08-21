import { prisma } from '../db';
import { classifyReview } from '../ai';

export async function classifyAndStore(reviewId: string) {
  const review = await prisma.review.findUnique({ where: { id: reviewId }, include: { organization: true } });
  if (!review) return;

  const result = await classifyReview(review.content, review.rating);
  await prisma.review.update({
    where: { id: reviewId },
    data: {
      sentiment: result.sentiment as any,
      severity: result.severity as any,
      status: 'PROCESSED',
    },
  });

  return result;
}
