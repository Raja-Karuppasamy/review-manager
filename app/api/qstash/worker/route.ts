import { NextRequest, NextResponse } from "next/server";
import { handlePostReply } from "@/lib/workflows/postReply";
import { verifyQstashSignature } from "@/lib/qstash";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifyQstashSignature(req.headers, raw)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const body = JSON.parse(raw);
  if (body.type === "POST_REPLY") {
    await handlePostReply(body.replyId);
  }
  return NextResponse.json({ ok: true });
}
