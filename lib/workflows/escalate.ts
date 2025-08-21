import { prisma } from "../db";

export async function maybeEscalate(reviewId: string) {
  const review = await prisma.review.findUnique({ where: { id: reviewId }});
  if (!review) return;

  const severe = review.severity === "HIGH" || review.severity === "CRITICAL";
  const negative = review.sentiment === "NEGATIVE" || (review.rating ?? 3) <= 2;

  if (severe || negative) {
    // create escalation if not exists
    const existing = await prisma.escalation.findUnique({ where: { reviewId: review.id }});
    if (!existing) {
      await prisma.escalation.create({
        data: {
          organizationId: review.organizationId,
          reviewId: review.id,
          priority: severe ? "CRITICAL" : "HIGH",
          status: "OPEN",
        }
      });
      await prisma.review.update({
        where: { id: review.id },
        data: { replyState: severe ? "HUMAN_REQUIRED" : undefined }
      });
    }
  }
}
