import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export type AIClassify = {
  sentiment: "POSITIVE"|"NEGATIVE"|"NEUTRAL",
  severity: "LOW"|"MEDIUM"|"HIGH"|"CRITICAL",
  serious: boolean
}

export async function classifyReview(text: string, rating?: number): Promise<AIClassify> {
  const prompt = `Classify customer review for sentiment and severity.
Return JSON with keys: sentiment one of POSITIVE|NEGATIVE|NEUTRAL, severity one of LOW|MEDIUM|HIGH|CRITICAL, serious boolean.
Consider star rating if provided. High severity if safety, legal, harassment, fraud, discrimination, injury, refund storm, etc.
Text: """${text}"""
Rating: ${rating ?? "n/a"}`;
  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
    response_format: { type: "json_object" as const },
  });
  return JSON.parse(res.choices[0].message.content!);
}

export async function draftReply(params: {
  businessName: string;
  reviewText: string;
  sentiment: "POSITIVE"|"NEGATIVE"|"NEUTRAL";
  severity: "LOW"|"MEDIUM"|"HIGH"|"CRITICAL";
  rating?: number;
  humanTouch?: boolean; // adds warmth, sign-off
}) {
  const { businessName, reviewText, sentiment, severity, rating, humanTouch } = params;
  const tone = sentiment === "POSITIVE" ? "warm, appreciative, concise"
    : sentiment === "NEGATIVE" ? "empathetic, apologetic, solution-oriented, concise"
    : "professional, concise";

  const guard = `No promises we can't keep. No legal admissions. Avoid personal data.`;
  const ask = `Write 1 short paragraph (max 70 words) in ${tone}.
Include businessName, avoid repeating complaints; offer next-step if severity>=HIGH.
End with a human sign-off like "- Team ${businessName}" only if humanTouch is true.`;

  const res = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.4,
    messages: [
      { role: "system", content: guard },
      { role: "user", content: `businessName=${businessName}\nsentiment=${sentiment}\nseverity=${severity}\nrating=${rating ?? ""}\nreview="${reviewText}"\nhumanTouch=${humanTouch ?? false}\n${ask}` }
    ]
  });
  return res.choices.message.content?.trim();
}
