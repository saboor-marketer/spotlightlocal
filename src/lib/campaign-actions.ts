"use server";

import { revalidatePath } from "next/cache";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  campaignApplications,
  campaigns,
  clientProfiles,
  creatorProfiles,
  deals,
} from "@/db/schema";
import { audit, requireRole } from "@/lib/auth";
import { notify } from "@/lib/notify";
import type { ActionState } from "@/lib/auth-actions";

export async function createCampaignAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireRole("CLIENT");
  const title = String(formData.get("title") ?? "").trim();
  const budget = Number(formData.get("budget") ?? 0);
  if (title.length < 3) return { error: "Campaign title is required" };
  if (!Number.isFinite(budget) || budget < 1000) {
    return { error: "Budget must be at least PKR 1,000" };
  }

  const profile = await db.query.clientProfiles.findFirst({
    where: eq(clientProfiles.userId, user.id),
  });
  const plan = profile?.subscriptionPlan ?? "FREE";
  const [{ value: activeCount }] = await db
    .select({ value: count() })
    .from(campaigns)
    .where(and(eq(campaigns.clientId, user.id), eq(campaigns.status, "OPEN")));
  const limit = plan === "PRO" ? 25 : 2;
  if (activeCount >= limit) {
    return {
      error: `Your ${plan} plan allows ${limit} active campaigns. Upgrade to Pro for more.`,
    };
  }

  const [campaign] = await db
    .insert(campaigns)
    .values({
      clientId: user.id,
      title,
      description: String(formData.get("description") ?? ""),
      objective: String(formData.get("objective") ?? ""),
      targetAudience: String(formData.get("targetAudience") ?? ""),
      platform: String(formData.get("platform") ?? "Instagram"),
      niche: String(formData.get("niche") ?? ""),
      budget: Math.round(budget),
      paymentModel: String(formData.get("paymentModel") ?? "FIXED"),
      deliverables: String(formData.get("deliverables") ?? ""),
      deadline: formData.get("deadline")
        ? new Date(String(formData.get("deadline")))
        : null,
      radiusKm: Math.min(10, Math.max(2, Number(formData.get("radiusKm") ?? 5))),
      status: "OPEN",
    })
    .returning();

  await audit(user.id, "CREATE_CAMPAIGN", "campaign", campaign.id);
  revalidatePath("/client/campaigns");
  return { ok: true, redirectTo: "/client/campaigns" };
}

export async function applyCampaignAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireRole("CREATOR");
  const campaignId = String(formData.get("campaignId") ?? "");
  const proposal = String(formData.get("proposal") ?? "").trim();
  const price = Number(formData.get("price") ?? 0);
  if (proposal.length < 10) return { error: "Write a short proposal (10+ characters)" };
  if (!Number.isFinite(price) || price < 500) {
    return { error: "Enter a valid proposed price" };
  }

  const campaign = await db.query.campaigns.findFirst({
    where: eq(campaigns.id, campaignId),
  });
  if (!campaign || campaign.status !== "OPEN") {
    return { error: "This campaign is no longer accepting applications" };
  }

  const existing = await db.query.campaignApplications.findFirst({
    where: and(
      eq(campaignApplications.campaignId, campaignId),
      eq(campaignApplications.creatorId, user.id)
    ),
  });
  if (existing) return { error: "You have already applied to this campaign" };

  await db.insert(campaignApplications).values({
    campaignId,
    creatorId: user.id,
    proposal,
    price: Math.round(price),
    status: "PENDING",
  });
  await notify(
    campaign.clientId,
    "New creator application",
    `${user.name} applied to ${campaign.title}.`,
    "/client/applications"
  );
  revalidatePath("/creator/campaigns");
  return { ok: true };
}

export async function updateApplicationAction(applicationId: string, status: string) {
  const user = await requireRole("CLIENT");
  const allowed = ["SHORTLISTED", "ACCEPTED", "REJECTED"];
  if (!allowed.includes(status)) return { error: "Invalid status" };

  const application = await db.query.campaignApplications.findFirst({
    where: eq(campaignApplications.id, applicationId),
    with: { campaign: true },
  });
  if (!application || application.campaign.clientId !== user.id) {
    return { error: "Application not found" };
  }

  await db
    .update(campaignApplications)
    .set({ status, updatedAt: new Date() })
    .where(eq(campaignApplications.id, applicationId));

  if (status === "ACCEPTED") {
    const existingDeal = await db.query.deals.findFirst({
      where: and(
        eq(deals.campaignId, application.campaignId),
        eq(deals.creatorId, application.creatorId)
      ),
    });
    if (!existingDeal) {
      await db.insert(deals).values({
        campaignId: application.campaignId,
        clientId: user.id,
        creatorId: application.creatorId,
        title: application.campaign.title,
        amount: application.price,
        platformFee: Math.round(application.price * 0.05),
        status: "DRAFT",
      });
    }
    await notify(
      application.creatorId,
      "Proposal accepted",
      `Your proposal for ${application.campaign.title} was accepted. A draft deal is ready.`,
      "/creator/deals"
    );
  } else {
    await notify(
      application.creatorId,
      `Application ${status.toLowerCase()}`,
      `Your application for ${application.campaign.title} is now ${status.toLowerCase()}.`,
      "/creator/applications"
    );
  }

  await audit(user.id, "UPDATE_APPLICATION", "campaign_application", applicationId, { status });
  revalidatePath("/client/applications");
  revalidatePath("/client/deals");
  return { ok: true };
}

export async function respondInvitationAction(applicationId: string, accept: boolean) {
  const user = await requireRole("CREATOR");
  const application = await db.query.campaignApplications.findFirst({
    where: and(
      eq(campaignApplications.id, applicationId),
      eq(campaignApplications.creatorId, user.id)
    ),
    with: { campaign: true },
  });
  if (!application || application.status !== "INVITED") {
    return { error: "Invitation not found" };
  }

  await db
    .update(campaignApplications)
    .set({ status: accept ? "ACCEPTED" : "REJECTED", updatedAt: new Date() })
    .where(eq(campaignApplications.id, applicationId));

  if (accept) {
    const existing = await db.query.deals.findFirst({
      where: and(
        eq(deals.campaignId, application.campaignId),
        eq(deals.creatorId, user.id)
      ),
    });
    if (!existing) {
      await db.insert(deals).values({
        campaignId: application.campaignId,
        clientId: application.campaign.clientId,
        creatorId: user.id,
        title: application.campaign.title,
        amount: application.price,
        platformFee: Math.round(application.price * 0.05),
        status: "DRAFT",
      });
    }
    await notify(
      application.campaign.clientId,
      "Invitation accepted",
      `${user.name} accepted your invitation to ${application.campaign.title}. A draft deal is ready to fund.`,
      "/client/deals"
    );
  }
  revalidatePath("/creator/invitations");
  return { ok: true };
}

export async function inviteCreatorAction(campaignId: string, creatorId: string) {
  const user = await requireRole("CLIENT");
  const campaign = await db.query.campaigns.findFirst({
    where: and(eq(campaigns.id, campaignId), eq(campaigns.clientId, user.id)),
  });
  if (!campaign) return { error: "Campaign not found" };
  const creator = await db.query.creatorProfiles.findFirst({
    where: eq(creatorProfiles.userId, creatorId),
  });
  if (!creator) return { error: "Creator not found" };

  await db
    .insert(campaignApplications)
    .values({
      campaignId,
      creatorId,
      proposal: "Invitation from the business.",
      price: creator.priceMin,
      status: "INVITED",
    })
    .onConflictDoUpdate({
      target: [campaignApplications.campaignId, campaignApplications.creatorId],
      set: { status: "INVITED", updatedAt: new Date() },
    });

  await notify(
    creatorId,
    "Campaign invitation",
    `${user.name} invited you to ${campaign.title}.`,
    "/creator/invitations"
  );
  revalidatePath("/client/discover");
  return { ok: true };
}