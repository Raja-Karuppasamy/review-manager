import { prisma } from '../db';
import { qstashPublish } from '../qstash';
import { postToProvider } from '../providers/poster';

export async function enqueuePostReply(replyId: string) {
  await qstashPublish({
    endpoint: '/api/qstash/worker',
    body: { type: 'POST_REPLY', replyId },
    delay: 0,
  });
}

export async function handlePostReply(replyId: string) {
  const reply = await prisma.reply.findUnique({ where: { id: replyId } });
  if (!reply) return;

  const review = await prisma.review.findUnique({ where: { id: reply.reviewId } });
  if (!review) return;

  const result = await postToProvider(review.provider, review.externalId, reply.content, review.organizationId);

  if (result.ok) {
    await prisma.reply.update({ where: { id: replyId }, data: { status: 'SENT', postedAt: new Date() } });
    await prisma.review.update({ where: { id: review.id }, data: { replyState: 'SENT', autoReplyId: replyId } });
  } else {
    await prisma.reply.update({ where: { id: replyId }, data: { status: 'FAILED', error: result.error ?? 'Unknown' } });
    await prisma.review.update({ where: { id: review.id }, data: { replyState: 'FAILED' } });
  }
}
