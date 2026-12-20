"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  campaignApplications,
  creatorProfiles,
  dealDeliverables,
  dealMessages,
  deals,
  disputes,
  ledgerEntries,
  ledgerTransactions,
  notifications,
  paymentTransactions,
  wallets,
} from "@/db/schema";
import { audit, ensureWallet, requireRole, requireUser } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { formatMoney } from "@/lib/utils";
import type { ActionState } from "@/lib/auth-actions";

async function getDealForUser(dealId: string, userId: string) {
  return db.query.deals.findFirst({
    where: and(
      eq(deals.id, dealId),
      sql`(${deals.clientId} = ${userId} or ${deals.creatorId} = ${userId})`
    ),
  });
}

export async function createDealAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireRole("CLIENT");
  const creatorId = String(formData.get("creatorId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const amount = Number(formData.get("amount") ?? 0);
  const campaignId = String(formData.get("campaignId") ?? "") || null;
  if (!creatorId) return { error: "Select a creator" };
  if (title.length < 3) return { error: "Deal title is required" };
  if (!Number.isFinite(amount) || amount < 500) {
    return { error: "Deal amount must be at least PKR 500" };
  }

  const [deal] = await db
    .insert(deals)
    .values({
      campaignId,
      clientId: user.id,
      creatorId,
      title,
      amount: Math.round(amount),
      platformFee: Math.round(amount * 0.05),
      status: "DRAFT",
    })
    .returning();

  if (campaignId) {
    await db
      .update(campaignApplications)
      .set({ status: "ACCEPTED", updatedAt: new Date() })
      .where(
        and(
          eq(campaignApplications.campaignId, campaignId),
          eq(campaignApplications.creatorId, creatorId)
        )
      );
  }

  await notify(
    creatorId,
    "New deal proposal",
    `${user.name} created a ${formatMoney(amount)} deal: ${title}.`,
    `/creator/deals/${deal.id}`
  );
  await audit(user.id, "CREATE_DEAL", "deal", deal.id, { amount });
  revalidatePath("/client/deals");
  return { ok: true, redirectTo: `/client/deals/${deal.id}` };
}

export async function fundDealAction(dealId: string) {
  const user = await requireRole("CLIENT");
  const deal = await db.query.deals.findFirst({
    where: and(eq(deals.id, dealId), eq(deals.clientId, user.id)),
  });
  if (!deal) return { error: "Deal not found" };
  if (deal.status !== "DRAFT") return { error: "Only draft deals can be funded" };

  await ensureWallet(user.id);
  const idempotencyKey = `escrow-fund:${dealId}`;

  return db.transaction(async (tx) => {
    const existing = await tx.query.ledgerTransactions.findFirst({
      where: eq(ledgerTransactions.idempotencyKey, idempotencyKey),
    });
    if (existing) return { error: "This escrow has already been funded" };

    const wallet = await tx.query.wallets.findFirst({
      where: eq(wallets.userId, user.id),
    });
    if (!wallet || wallet.availableBalance < deal.amount) {
      return {
        error: `Insufficient mock balance. You have ${formatMoney(
          wallet?.availableBalance ?? 0
        )} available. Add demo funds in the escrow page.`,
      };
    }

    await tx
      .update(wallets)
      .set({
        availableBalance: wallet.availableBalance - deal.amount,
        escrowBalance: wallet.escrowBalance + deal.amount,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, wallet.id));

    const [transaction] = await tx
      .insert(ledgerTransactions)
      .values({
        reference: `fund-${deal.id}`,
        idempotencyKey,
        type: "ESCROW_FUND",
        amount: deal.amount,
        meta: { dealId: deal.id, mock: true },
      })
      .returning();

    await tx.insert(ledgerEntries).values([
      {
        transactionId: transaction.id,
        accountId: wallet.id,
        direction: "DEBIT",
        amount: deal.amount,
      },
      {
        transactionId: transaction.id,
        accountId: `escrow:${deal.id}`,
        direction: "CREDIT",
        amount: deal.amount,
      },
    ]);

    await tx.insert(paymentTransactions).values({
      userId: user.id,
      dealId: deal.id,
      type: "ESCROW_FUND",
      amount: deal.amount,
      method: "MOCK_ESCROW",
      reference: `fund-${deal.id}`,
    });

    await tx
      .update(deals)
      .set({ status: "FUNDED_ESCROW", escrowFunded: true, updatedAt: new Date() })
      .where(eq(deals.id, deal.id));

    await notify(
      deal.creatorId,
      "Escrow funded",
      `${formatMoney(deal.amount)} is now held in mock escrow for ${deal.title}.`,
      `/creator/deals/${deal.id}`
    );
    await audit(user.id, "FUND_ESCROW", "deal", deal.id, { amount: deal.amount, mock: true });
    revalidatePath(`/client/deals/${deal.id}`);
    return { ok: true };
  });
}

export async function submitDeliverableAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireRole("CREATOR");
  const dealId = String(formData.get("dealId") ?? "");
  const deal = await db.query.deals.findFirst({
    where: and(eq(deals.id, dealId), eq(deals.creatorId, user.id)),
  });
  if (!deal) return { error: "Deal not found" };
  if (!["FUNDED_ESCROW", "REVISION_REQUESTED"].includes(deal.status)) {
    return { error: "This deal is not accepting content submissions" };
  }

  const [deliverable] = await db
    .insert(dealDeliverables)
    .values({
      dealId,
      kind: String(formData.get("kind") ?? "CONTENT"),
      url: String(formData.get("url") ?? "") || null,
      caption: String(formData.get("caption") ?? ""),
      script: String(formData.get("script") ?? ""),
      hashtags: String(formData.get("hashtags") ?? ""),
      status: "SUBMITTED",
    })
    .returning();

  await db
    .update(deals)
    .set({ status: "IN_REVIEW", revisionNote: null, updatedAt: new Date() })
    .where(eq(deals.id, dealId));

  await notify(
    deal.clientId,
    "Content submitted for review",
    `${user.name} submitted content for ${deal.title}.`,
    `/client/deals/${dealId}`
  );
  await audit(user.id, "SUBMIT_DELIVERABLE", "deal_deliverable", deliverable.id);
  revalidatePath(`/creator/deals/${dealId}`);
  revalidatePath(`/client/deals/${dealId}`);
  return { ok: true };
}

export async function requestRevisionAction(dealId: string, note: string) {
  const user = await requireRole("CLIENT");
  if (note.trim().length < 3) return { error: "Add a revision note" };
  const deal = await db.query.deals.findFirst({
    where: and(eq(deals.id, dealId), eq(deals.clientId, user.id)),
  });
  if (!deal) return { error: "Deal not found" };
  if (deal.status !== "IN_REVIEW") return { error: "Only submitted content can be revised" };

  await db
    .update(deals)
    .set({ status: "REVISION_REQUESTED", revisionNote: note, updatedAt: new Date() })
    .where(eq(deals.id, dealId));
  await db
    .update(dealDeliverables)
    .set({ status: "REVISION_REQUESTED" })
    .where(eq(dealDeliverables.dealId, dealId));
  await notify(
    deal.creatorId,
    "Revision requested",
    `${user.name}: ${note}`,
    `/creator/deals/${dealId}`
  );
  revalidatePath(`/client/deals/${dealId}`);
  return { ok: true };
}

export async function approveDealAction(dealId: string) {
  const user = await requireRole("CLIENT");
  const deal = await db.query.deals.findFirst({
    where: and(eq(deals.id, dealId), eq(deals.clientId, user.id)),
  });
  if (!deal) return { error: "Deal not found" };
  if (deal.status !== "IN_REVIEW") return { error: "Only content in review can be approved" };

  await ensureWallet(user.id);
  await ensureWallet(deal.creatorId);
  const idempotencyKey = `escrow-release:${dealId}`;

  return db.transaction(async (tx) => {
    const existing = await tx.query.ledgerTransactions.findFirst({
      where: eq(ledgerTransactions.idempotencyKey, idempotencyKey),
    });
    if (existing) return { error: "This deal has already been released" };

    const clientWallet = await tx.query.wallets.findFirst({
      where: eq(wallets.userId, user.id),
    });
    const creatorWallet = await tx.query.wallets.findFirst({
      where: eq(wallets.userId, deal.creatorId),
    });
    if (!clientWallet || clientWallet.escrowBalance < deal.amount || !creatorWallet) {
      return { error: "Escrow balance is inconsistent. Contact support." };
    }
    const net = deal.amount - deal.platformFee;

    await tx
      .update(wallets)
      .set({
        escrowBalance: clientWallet.escrowBalance - deal.amount,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, clientWallet.id));
    await tx
      .update(wallets)
      .set({
        availableBalance: creatorWallet.availableBalance + net,
        totalEarnings: creatorWallet.totalEarnings + net,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, creatorWallet.id));

    const [transaction] = await tx
      .insert(ledgerTransactions)
      .values({
        reference: `release-${deal.id}`,
        idempotencyKey,
        type: "ESCROW_RELEASE",
        amount: deal.amount,
        meta: { dealId: deal.id, platformFee: deal.platformFee, mock: true },
      })
      .returning();
    await tx.insert(ledgerEntries).values([
      {
        transactionId: transaction.id,
        accountId: `escrow:${deal.id}`,
        direction: "DEBIT",
        amount: deal.amount,
      },
      {
        transactionId: transaction.id,
        accountId: creatorWallet.id,
        direction: "CREDIT",
        amount: net,
      },
      {
        transactionId: transaction.id,
        accountId: "platform:fees",
        direction: "CREDIT",
        amount: deal.platformFee,
      },
    ]);

    await tx.insert(paymentTransactions).values({
      userId: deal.creatorId,
      dealId: deal.id,
      type: "ESCROW_RELEASE",
      amount: net,
      method: "MOCK_ESCROW",
      reference: `release-${deal.id}`,
    });
    await tx
      .update(dealDeliverables)
      .set({ status: "APPROVED" })
      .where(eq(dealDeliverables.dealId, deal.id));
    await tx
      .update(deals)
      .set({ status: "RELEASED", updatedAt: new Date() })
      .where(eq(deals.id, deal.id));
    await tx
      .update(creatorProfiles)
      .set({ completedDeals: sql`${creatorProfiles.completedDeals} + 1` })
      .where(eq(creatorProfiles.userId, deal.creatorId));

    await notify(
      deal.creatorId,
      "Payment released",
      `${formatMoney(net)} was added to your wallet for ${deal.title}.`,
      "/creator/wallet"
    );
    await audit(user.id, "RELEASE_ESCROW", "deal", deal.id, { amount: net, mock: true });
    revalidatePath(`/client/deals/${dealId}`);
    return { ok: true };
  });
}

export async function sendMessageAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const dealId = String(formData.get("dealId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: "Message cannot be empty" };
  const deal = await getDealForUser(dealId, user.id);
  if (!deal) return { error: "Deal not found" };

  await db.insert(dealMessages).values({ dealId, senderId: user.id, body });
  const recipient = deal.clientId === user.id ? deal.creatorId : deal.clientId;
  await notify(
    recipient,
    "New deal message",
    `${user.name}: ${body.slice(0, 80)}`,
    `${user.role === "CLIENT" ? "/creator" : "/client"}/deals/${dealId}`
  );
  revalidatePath(`/client/deals/${dealId}`);
  revalidatePath(`/creator/deals/${dealId}`);
  return { ok: true };
}

export async function raiseDisputeAction(dealId: string, reason: string) {
  const user = await requireUser();
  if (reason.trim().length < 5) return { error: "Describe the dispute" };
  const deal = await getDealForUser(dealId, user.id);
  if (!deal) return { error: "Deal not found" };

  const [dispute] = await db
    .insert(disputes)
    .values({ dealId, raisedById: user.id, reason, status: "OPEN" })
    .returning();
  await db
    .update(deals)
    .set({ status: "DISPUTED", updatedAt: new Date() })
    .where(eq(deals.id, dealId));
  await notify(
    deal.clientId === user.id ? deal.creatorId : deal.clientId,
    "Dispute opened",
    `${user.name} opened a dispute on ${deal.title}.`,
    "/admin/disputes"
  );
  await audit(user.id, "OPEN_DISPUTE", "dispute", dispute.id);
  revalidatePath(`/client/deals/${dealId}`);
  revalidatePath(`/creator/deals/${dealId}`);
  return { ok: true };
}