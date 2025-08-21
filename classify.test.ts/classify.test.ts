import { describe, it, expect, vi } from 'vitest';
import { classifyAndStore } from '../lib/workflows/classify';
import { prisma } from '../lib/db';

describe("classifyAndStore", () => {
  it("should classify a review and update DB", async () => {
    // Arrange: create a test review
    const review = await prisma.review.create({
      data: {
        id: "test-review-1",
        organizationId: "test-org",
        provider: "GOOGLE",
        externalId: "ext-1",
        rating: 5,
        content: "Great service!",
        createdAt: new Date(),
        status: "PENDING",
      },
    });

    // Mock classifyReview to return desired classification
    vi.mock('../lib/ai', () => ({
      classifyReview: vi.fn().mockResolvedValue({
        sentiment: "POSITIVE",
        severity: "LOW",
        serious: false,
      }),
    }));

    // Act
    await classifyAndStore("test-review-1");

    // Assert DB updates correctly
    const updated = await prisma.review.findUnique({ where: { id: "test-review-1" }});
    expect(updated?.sentiment).toBe("POSITIVE");
    expect(updated?.status).toBe("PROCESSED");

    // Cleanup
    await prisma.review.delete({ where: { id: "test-review-1" }});
  });
});
