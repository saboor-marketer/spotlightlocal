import { eq } from "drizzle-orm";
import { db } from "@/db";
import { creatorProfiles } from "@/db/schema";
import { requireRole } from "@/lib/auth";

export async function getCurrentCreatorContext() {
  const user = await requireRole("CREATOR");
  const creatorProfile = await db.query.creatorProfiles.findFirst({
    where: eq(creatorProfiles.userId, user.id),
  });
  return { user, creatorProfile: creatorProfile ?? null };
}

export type CreatorContext = Awaited<ReturnType<typeof getCurrentCreatorContext>>;