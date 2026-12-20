import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { aiReviews } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { analyzeContent } from "@/lib/ai";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || (!body.caption && !body.script)) {
    return NextResponse.json({ error: "caption or script is required" }, { status: 400 });
  }

  const analysis = await analyzeContent({
    campaignBrief: String(body.campaignBrief ?? ""),
    caption: String(body.caption ?? ""),
    script: String(body.script ?? ""),
    hashtags: String(body.hashtags ?? ""),
    mediaUrl: body.mediaUrl ? String(body.mediaUrl) : null,
  });

  const [review] = await db
    .insert(aiReviews)
    .values({
      userId: user.id,
      dealId: body.dealId ? String(body.dealId) : null,
      campaignBrief: String(body.campaignBrief ?? ""),
      caption: String(body.caption ?? ""),
      script: String(body.script ?? ""),
      hashtags: String(body.hashtags ?? ""),
      mediaUrl: body.mediaUrl ? String(body.mediaUrl) : null,
      ...analysis,
    })
    .returning();

  return NextResponse.json({
    mode: analysis.mode,
    notice:
      analysis.mode === "DEMO"
        ? "Simulated heuristic feedback, not genuine AI analysis"
        : "Live AI analysis",
    review,
  });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.query.aiReviews.findMany({
    where: eq(aiReviews.userId, user.id),
    orderBy: [desc(aiReviews.createdAt)],
    limit: 20,
  });
  return NextResponse.json({ reviews: rows });
}