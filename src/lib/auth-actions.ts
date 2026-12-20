"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import {
  clientProfiles,
  creatorProfiles,
  socialAccounts,
  subscriptionPlans,
  subscriptions,
  users,
  wallets,
} from "@/db/schema";
import {
  audit,
  createSession,
  destroySession,
  ensureWallet,
  requireRole,
  requireUser,
} from "@/lib/auth";
import { ensureDemoData, getDemoUserId, isDemoModeEnabled } from "@/lib/seed";
import { parseNiches } from "@/lib/utils";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["CLIENT", "CREATOR"]),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export type ActionState = { error?: string; ok?: boolean; redirectTo?: string };

export async function registerAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid registration details" };
  }

  const existing = await db.query.users.findFirst({
    where: eq(users.email, parsed.data.email),
  });
  if (existing) return { error: "An account with this email already exists" };

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const [user] = await db
    .insert(users)
    .values({
      email: parsed.data.email,
      passwordHash,
      name: parsed.data.name,
      role: parsed.data.role,
    })
    .returning();

  if (parsed.data.role === "CLIENT") {
    await db.insert(clientProfiles).values({
      userId: user.id,
      businessName: parsed.data.name,
      lat: 31.5204,
      lng: 74.3587,
    });
  } else {
    await db.insert(creatorProfiles).values({
      userId: user.id,
      displayName: parsed.data.name,
      lat: 31.5204,
      lng: 74.3587,
    });
  }
  await db.insert(wallets).values({ userId: user.id });
  await createSession(user.id);
  await audit(user.id, "REGISTER", "user", user.id, { role: user.role });

  return {
    ok: true,
    redirectTo: parsed.data.role === "CLIENT" ? "/client/profile" : "/creator/profile",
  };
}

export async function loginAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid login details" };
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, parsed.data.email),
  });
  if (!user) return { error: "Invalid email or password" };

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) return { error: "Invalid email or password" };
  if (user.status !== "ACTIVE") return { error: "This account has been suspended" };

  await createSession(user.id);
  await audit(user.id, "LOGIN", "user", user.id);
  return {
    ok: true,
    redirectTo:
      user.role === "ADMIN" ? "/admin" : user.role === "CREATOR" ? "/creator" : "/client",
  };
}

export async function demoLoginAction(role: "CLIENT" | "CREATOR" | "ADMIN") {
  if (!isDemoModeEnabled()) {
    return { error: "Demo access is disabled on this deployment" };
  }
  await ensureDemoData();
  const userId = await getDemoUserId(role);
  if (!userId) return { error: "Demo account is unavailable" };
  await createSession(userId);
  return {
    ok: true,
    redirectTo: role === "ADMIN" ? "/admin" : role === "CREATOR" ? "/creator" : "/client",
  };
}

export async function logoutAction() {
  const user = await requireUser();
  await audit(user.id, "LOGOUT", "user", user.id);
  await destroySession();
  redirect("/");
}

export async function saveClientProfileAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireRole("CLIENT");
  const businessName = String(formData.get("businessName") ?? "").trim();
  if (businessName.length < 2) return { error: "Business name is required" };

  const values = {
    businessName,
    category: String(formData.get("category") ?? "Restaurant & Cafe"),
    address: String(formData.get("address") ?? ""),
    lat: Number(formData.get("lat") ?? 31.5204),
    lng: Number(formData.get("lng") ?? 74.3587),
    logoUrl: String(formData.get("logoUrl") ?? "") || null,
    marketingGoals: String(formData.get("marketingGoals") ?? ""),
    discoveryRadiusKm: Math.min(10, Math.max(2, Number(formData.get("radiusKm") ?? 5))),
    updatedAt: new Date(),
  };

  await db
    .insert(clientProfiles)
    .values({ userId: user.id, ...values })
    .onConflictDoUpdate({ target: clientProfiles.userId, set: values });

  const name = String(formData.get("name") ?? "").trim();
  if (name) await db.update(users).set({ name, updatedAt: new Date() }).where(eq(users.id, user.id));
  await audit(user.id, "UPDATE_PROFILE", "client_profile", user.id);
  revalidatePath("/client");
  return { ok: true };
}

export async function saveCreatorProfileAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireRole("CREATOR");
  const displayName = String(formData.get("displayName") ?? "").trim();
  if (displayName.length < 2) return { error: "Display name is required" };

  const values = {
    displayName,
    bio: String(formData.get("bio") ?? ""),
    profilePicture: String(formData.get("profilePicture") ?? "") || null,
    instagram: String(formData.get("instagram") ?? "") || null,
    tiktok: String(formData.get("tiktok") ?? "") || null,
    youtube: String(formData.get("youtube") ?? "") || null,
    followerCount: Math.max(0, Number(formData.get("followerCount") ?? 0)),
    engagementRate: Math.max(0, Number(formData.get("engagementRate") ?? 0)),
    niches: parseNiches(String(formData.get("niches") ?? "")).join(", "),
    location: String(formData.get("location") ?? ""),
    lat: Number(formData.get("lat") ?? 31.5204),
    lng: Number(formData.get("lng") ?? 74.3587),
    availability: String(formData.get("availability") ?? "AVAILABLE"),
    priceMin: Math.max(0, Number(formData.get("priceMin") ?? 0)),
    priceMax: Math.max(0, Number(formData.get("priceMax") ?? 0)),
    updatedAt: new Date(),
  };

  const [profile] = await db
    .insert(creatorProfiles)
    .values({ userId: user.id, ...values })
    .onConflictDoUpdate({ target: creatorProfiles.userId, set: values })
    .returning();

  const name = String(formData.get("name") ?? "").trim();
  if (name) await db.update(users).set({ name, updatedAt: new Date() }).where(eq(users.id, user.id));

  const platforms = [
    { platform: "Instagram", handle: values.instagram },
    { platform: "TikTok", handle: values.tiktok },
    { platform: "YouTube", handle: values.youtube },
  ];
  for (const entry of platforms) {
    if (!entry.handle) continue;
    const existing = await db.query.socialAccounts.findFirst({
      where: eq(socialAccounts.creatorId, profile.id),
    });
    if (existing) {
      await db
        .update(socialAccounts)
        .set({
          platform: entry.platform,
          handle: entry.handle,
          followers: values.followerCount,
          engagementRate: values.engagementRate,
        })
        .where(eq(socialAccounts.id, existing.id));
    } else {
      await db.insert(socialAccounts).values({
        creatorId: profile.id,
        platform: entry.platform,
        handle: entry.handle,
        followers: values.followerCount,
        engagementRate: values.engagementRate,
      });
    }
  }

  await ensureWallet(user.id);
  await audit(user.id, "UPDATE_PROFILE", "creator_profile", user.id);
  revalidatePath("/creator");
  return { ok: true };
}

export async function subscribeAction(planName: string) {
  const user = await requireRole("CLIENT");
  const plan = await db.query.subscriptionPlans.findFirst({
    where: eq(subscriptionPlans.name, planName),
  });
  if (!plan) return { error: "Plan not found" };

  await db
    .update(clientProfiles)
    .set({ subscriptionPlan: plan.name, updatedAt: new Date() })
    .where(eq(clientProfiles.userId, user.id));

  const existing = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, user.id),
  });
  const renewsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  if (existing) {
    await db
      .update(subscriptions)
      .set({ planId: plan.id, status: "ACTIVE", renewsAt })
      .where(eq(subscriptions.id, existing.id));
  } else {
    await db.insert(subscriptions).values({
      userId: user.id,
      planId: plan.id,
      status: "ACTIVE",
      renewsAt,
    });
  }
  await audit(user.id, "SUBSCRIBE", "subscription_plan", plan.id, {
    plan: plan.name,
    mockBilling: true,
  });
  revalidatePath("/client/subscription");
  return { ok: true };
}