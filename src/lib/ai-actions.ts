"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { aiReviews, dealDeliverables } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { analyzeContent } from "@/lib/ai";
import type { ActionState } from "@/lib/auth-actions";

export async function runAiReviewAction(
  _previous: ActionState & { review?: typeof aiReviews.$inferSelect },
  formData: FormData
): Promise<ActionState & { review?: typeof aiReviews.$inferSelect }> {
  const user = await requireUser();
  const campaignBrief = String(formData.get("campaignBrief") ?? "");
  const caption = String(formData.get("caption") ?? "");
  const script = String(formData.get("script") ?? "");
  const hashtags = String(formData.get("hashtags") ?? "");
  const mediaUrl = String(formData.get("mediaUrl") ?? "") || null;
  const dealId = String(formData.get("dealId") ?? "") || null;

  if (!caption.trim() && !script.trim()) {
    return { error: "Add a caption or video script to review" };
  }

  const analysis = await analyzeContent({
    campaignBrief,
    caption,
    script,
    hashtags,
    mediaUrl,
  });

  const [review] = await db
    .insert(aiReviews)
    .values({
      userId: user.id,
      dealId,
      campaignBrief,
      caption,
      script,
      hashtags,
      mediaUrl,
      ...analysis,
    })
    .returning();

  if (dealId) {
    const latest = await db.query.dealDeliverables.findFirst({
      where: eq(dealDeliverables.dealId, dealId),
      orderBy: (deliverable, { desc }) => [desc(deliverable.createdAt)],
    });
    if (latest) {
      await db
        .update(dealDeliverables)
        .set({ aiReviewId: review.id })
        .where(eq(dealDeliverables.id, latest.id));
    }
  }

  revalidatePath("/creator/ai-checker");
  return { ok: true, review };
}