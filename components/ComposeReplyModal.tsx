"use client";
import { useState } from "react";

export default function ComposeReplyModal({ review, onClose }: { review: any, onClose: () => void }) {
  const [text, setText] = useState("");

  async function handleSend() {
    // Call your API to post manual reply
    await fetch("/api/replies/manual", {
      method: "POST",
      body: JSON.stringify({ reviewId: review.id, content: text }),
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
      <div className="bg-white p-4 rounded w-96">
        <h3 className="text-xl font-semibold mb-2">Reply to Review</h3>
        <textarea 
          className="w-full border p-2 mb-4" 
          rows={5} value={text} onChange={e => setText(e.target.value)} 
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded mr-2" onClick={handleSend}>Send</button>
        <button onClick={onClose} className="px-4 py-2 rounded border">Cancel</button>
      </div>
    </div>
  );
}
