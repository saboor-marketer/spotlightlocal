import { db } from "@/db";
import { notifications } from "@/db/schema";

export async function notify(
  userId: string,
  title: string,
  body: string,
  href?: string
) {
  await db.insert(notifications).values({ userId, title, body, href });
}

export async function markNotificationsRead(userId: string) {
  const { eq } = await import("drizzle-orm");
  await db
    .update(notifications)
    .set({ read: true })
    .where(eq(notifications.userId, userId));
}