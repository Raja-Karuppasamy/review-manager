import { prisma } from "@/lib/db";
import ReviewCard from "@/components/ReviewCard";

export default async function ReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Recent Reviews</h2>
      {reviews.length === 0 ? (
        <p>No reviews found</p>
      ) : (
        reviews.map((r) => <ReviewCard key={r.id} review={r} />)
      )}
    </div>
  );
}
