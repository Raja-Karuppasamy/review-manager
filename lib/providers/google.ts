export async function normalizeGoogleReview(raw: any) {
  return {
    provider: 'GOOGLE',
    externalId: raw.reviewId,
    rating: raw.starRating,
    title: raw.title ?? null,
    content: raw.comment,
    authorName: raw.reviewer?.displayName ?? null,
    createdAt: new Date(raw.createTime),
    locationExternalId: raw.locationId,
    metadata: raw,
  };
}

export async function postGoogleReply(accessToken: string, reviewExternalId: string, text: string) {
  // Implement Google My Business API reply call here.
  return { ok: true };
}
