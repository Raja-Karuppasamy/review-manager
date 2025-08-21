"use client";
import React from "react";

export default function ReviewCard({ review }: { review: any }) {
  return (
    <div className="border rounded p-4 mb-3">
      <div className="flex items-center gap-2">
        <span className="text-xs px-2 py-1 bg-gray-200 rounded">{review.provider}</span>
        <span className="text-sm font-semibold">{review.authorName ?? "Customer"}</span>
        <span className="ml-auto text-sm font-semibold">{review.rating}★</span>
      </div>
      <p className="mt-2 text-sm">{review.content}</p>
      <div className="mt-2 flex items-center gap-3 text-xs">
        <span className={`px-2 py-1 rounded ${review.sentiment === "NEGATIVE" ? "bg-red-100 text-red-700" : (review.sentiment === "POSITIVE" ? "bg-green-100 text-green-700" : "bg-gray-100")}`}>
          {review.sentiment ?? "—"}
        </span>
        <span className="px-2 py-1 rounded bg-gray-100">{review.severity ?? "—"}</span>
      </div>
    </div>
  );
}
