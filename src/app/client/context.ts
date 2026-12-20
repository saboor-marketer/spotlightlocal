import { eq } from "drizzle-orm";
import { db } from "@/db";
import { clientProfiles } from "@/db/schema";
import { requireRole } from "@/lib/auth";

export async function getCurrentClientContext() {
  const user = await requireRole("CLIENT");
  const clientProfile = await db.query.clientProfiles.findFirst({
    where: eq(clientProfiles.userId, user.id),
  });
  return { user, clientProfile: clientProfile ?? null };
}