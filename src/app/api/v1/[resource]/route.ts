import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  campaignApplications,
  campaigns,
  creatorProfiles,
  deals,
  notifications,
  wallets,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { haversineKm, rankCreator } from "@/lib/utils";
import { ensureDemoData, isDemoModeEnabled } from "@/lib/seed";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (resource === "creators") {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? 31.5204);
    const lng = Number(url.searchParams.get("lng") ?? 74.3587);
    const radius = Math.min(10, Math.max(2, Number(url.searchParams.get("radius") ?? 5)));
    const rows = await db.query.creatorProfiles.findMany();
    const creators = rows
      .map((profile) => ({
        ...profile,
        distanceKm:
          profile.lat != null && profile.lng != null
            ? Number(haversineKm(lat, lng, profile.lat, profile.lng).toFixed(2))
            : null,
        match: rankCreator(profile, { originLat: lat, originLng: lng, radiusKm: radius }),
      }))
      .filter((row) => row.distanceKm == null || row.distanceKm <= radius)
      .sort((a, b) => b.match.score - a.match.score);
    return NextResponse.json({ creators, radiusKm: radius });
  }

  if (resource === "campaigns") {
    if (user.role === "CLIENT") {
      const rows = await db.query.campaigns.findMany({
        where: eq(campaigns.clientId, user.id),
        with: { applications: true },
        orderBy: [desc(campaigns.createdAt)],
      });
      return NextResponse.json({ campaigns: rows });
    }
    const rows = await db.query.campaigns.findMany({
      where: eq(campaigns.status, "OPEN"),
      orderBy: [desc(campaigns.createdAt)],
    });
    return NextResponse.json({ campaigns: rows });
  }

  if (resource === "deals") {
    const rows = await db.query.deals.findMany({
      where:
        user.role === "CLIENT"
          ? eq(deals.clientId, user.id)
          : user.role === "CREATOR"
            ? eq(deals.creatorId, user.id)
            : undefined,
      orderBy: [desc(deals.createdAt)],
    });
    return NextResponse.json({ deals: rows });
  }

  if (resource === "applications") {
    if (user.role === "CREATOR") {
      const rows = await db.query.campaignApplications.findMany({
        where: eq(campaignApplications.creatorId, user.id),
        with: { campaign: true },
      });
      return NextResponse.json({ applications: rows });
    }
    if (user.role === "CLIENT") {
      const myCampaigns = await db.query.campaigns.findMany({
        where: eq(campaigns.clientId, user.id),
        columns: { id: true },
      });
      const ids = myCampaigns.map((campaign) => campaign.id);
      const rows = ids.length
        ? await db.query.campaignApplications.findMany({
            where: inArray(campaignApplications.campaignId, ids),
            with: { campaign: true, creator: true },
          })
        : [];
      return NextResponse.json({ applications: rows });
    }
    const rows = await db.query.campaignApplications.findMany({
      with: { campaign: true, creator: true },
    });
    return NextResponse.json({ applications: rows });
  }

  if (resource === "wallet") {
    const wallet = await db.query.wallets.findFirst({
      where: eq(wallets.userId, user.id),
    });
    return NextResponse.json({ wallet, simulated: true });
  }

  if (resource === "notifications") {
    const rows = await db.query.notifications.findMany({
      where: eq(notifications.userId, user.id),
      orderBy: [desc(notifications.createdAt)],
      limit: 20,
    });
    return NextResponse.json({ notifications: rows });
  }

  return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  if (resource === "seed") {
    if (!isDemoModeEnabled()) {
      return NextResponse.json(
        { error: "Demo seeding is disabled on this deployment" },
        { status: 403 }
      );
    }
    await ensureDemoData();
    return NextResponse.json({
      ok: true,
      demoAccounts: ["client@spotlightlocal.app", "creator@spotlightlocal.app", "admin@spotlightlocal.app"],
      password: "password123",
    });
  }
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}