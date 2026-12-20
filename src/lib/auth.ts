import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, clientProfiles, creatorProfiles, wallets, auditLogs } from "@/db/schema";

const SESSION_COOKIE = "sl_session";
const SESSION_DAYS = 30;

export type CurrentUser = typeof users.$inferSelect & {
  clientProfile: typeof clientProfiles.$inferSelect | null;
  creatorProfile: typeof creatorProfiles.$inferSelect | null;
  wallet: typeof wallets.$inferSelect | null;
};

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.query.sessions.findFirst({
    where: and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())),
  });
  if (!session) return null;

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.userId),
    with: { clientProfile: true, creatorProfile: true, wallet: true },
  });
  return (user as CurrentUser) ?? null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(role: "CLIENT" | "CREATOR" | "ADMIN") {
  const user = await requireUser();
  if (user.role !== role) {
    redirect(user.role === "ADMIN" ? "/admin" : user.role === "CREATOR" ? "/creator" : "/client");
  }
  return user;
}

export async function createSession(userId: string) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ token, userId, expiresAt });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.token, token));
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function ensureWallet(userId: string) {
  const existing = await db.query.wallets.findFirst({
    where: eq(wallets.userId, userId),
  });
  if (existing) return existing;
  const [wallet] = await db.insert(wallets).values({ userId }).returning();
  return wallet;
}

export async function audit(
  userId: string | null,
  action: string,
  entity: string,
  entityId?: string,
  meta?: unknown
) {
  await db.insert(auditLogs).values({
    userId,
    action,
    entity,
    entityId,
    meta: meta as Record<string, unknown> | undefined,
  });
}