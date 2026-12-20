"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  creatorProfiles,
  deals,
  disputes,
  ledgerEntries,
  ledgerTransactions,
  platformSettings,
  users,
  wallets,
} from "@/db/schema";
import { audit, ensureWallet, requireRole } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { formatMoney } from "@/lib/utils";
import type { ActionState } from "@/lib/auth-actions";

export async function setUserStatusAction(userId: string, status: "ACTIVE" | "SUSPENDED") {
  const admin = await requireRole("ADMIN");
  if (userId === admin.id) return { error: "You cannot change your own status" };
  await db.update(users).set({ status, updatedAt: new Date() }).where(eq(users.id, userId));
  await audit(admin.id, "SET_USER_STATUS", "user", userId, { status });
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function verifyCreatorAction(userId: string, verified: boolean) {
  const admin = await requireRole("ADMIN");
  await db
    .update(creatorProfiles)
    .set({
      verified,
      verificationStatus: verified ? "VERIFIED" : "REJECTED",
      updatedAt: new Date(),
    })
    .where(eq(creatorProfiles.userId, userId));
  await notify(
    userId,
    verified ? "Profile verified" : "Verification update",
    verified
      ? "Your creator profile now displays a verification badge."
      : "Your verification request needs more information. Update your social accounts and contact support.",
    "/creator/profile"
  );
  await audit(admin.id, verified ? "VERIFY_CREATOR" : "REJECT_CREATOR", "user", userId);
  revalidatePath("/admin/verification");
  return { ok: true };
}

export async function resolveDisputeAction(
  disputeId: string,
  action: "RELEASE" | "REFUND",
  resolution: string
) {
  const admin = await requireRole("ADMIN");
  const dispute = await db.query.disputes.findFirst({
    where: eq(disputes.id, disputeId),
    with: { deal: true },
  });
  if (!dispute) return { error: "Dispute not found" };
  if (dispute.status !== "OPEN") return { error: "Dispute is already resolved" };
  const deal = dispute.deal;

  await ensureWallet(deal.clientId);
  await ensureWallet(deal.creatorId);

  await db.transaction(async (tx) => {
    const clientWallet = await tx.query.wallets.findFirst({
      where: eq(wallets.userId, deal.clientId),
    });
    const creatorWallet = await tx.query.wallets.findFirst({
      where: eq(wallets.userId, deal.creatorId),
    });
    if (!clientWallet || !creatorWallet) throw new Error("Wallet missing");

    if (deal.escrowFunded && clientWallet.escrowBalance >= deal.amount) {
      const net = deal.amount - deal.platformFee;
      const toCreator = action === "RELEASE";
      await tx
        .update(wallets)
        .set({
          escrowBalance: clientWallet.escrowBalance - deal.amount,
          availableBalance:
            action === "REFUND"
              ? clientWallet.availableBalance + deal.amount
              : clientWallet.availableBalance,
          updatedAt: new Date(),
        })
        .where(eq(wallets.id, clientWallet.id));
      if (toCreator) {
        await tx
          .update(wallets)
          .set({
            availableBalance: creatorWallet.availableBalance + net,
            totalEarnings: creatorWallet.totalEarnings + net,
            updatedAt: new Date(),
          })
          .where(eq(wallets.id, creatorWallet.id));
      }
      const reference = `dispute-${action.toLowerCase()}-${deal.id}`;
      const [transaction] = await tx
        .insert(ledgerTransactions)
        .values({
          reference,
          type: action === "REFUND" ? "ESCROW_REFUND" : "ESCROW_RELEASE",
          amount: deal.amount,
          meta: { disputeId, mock: true },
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
          accountId: toCreator ? creatorWallet.id : clientWallet.id,
          direction: "CREDIT",
          amount: toCreator ? net : deal.amount,
        },
      ]);
    }

    await tx
      .update(deals)
      .set({
        status: action === "REFUND" ? "REFUNDED" : "RELEASED",
        updatedAt: new Date(),
      })
      .where(eq(deals.id, deal.id));
    await tx
      .update(disputes)
      .set({ status: "RESOLVED", resolution, resolvedAt: new Date() })
      .where(eq(disputes.id, disputeId));
  });

  await notify(
    deal.creatorId,
    "Dispute resolved",
    `${resolution || "An admin resolved the dispute."} ${formatMoney(deal.amount)} ${action === "REFUND" ? "refunded to the business" : "released to the creator"}.`,
    `/creator/deals/${deal.id}`
  );
  await notify(
    deal.clientId,
    "Dispute resolved",
    resolution || `Escrow ${action === "REFUND" ? "refunded" : "released"}.`,
    `/client/deals/${deal.id}`
  );
  await audit(admin.id, "RESOLVE_DISPUTE", "dispute", disputeId, { action, mock: true });
  revalidatePath("/admin/disputes");
  return { ok: true };
}

export async function updateSettingsAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireRole("ADMIN");
  const fee = Math.min(30, Math.max(0, Number(formData.get("fee") ?? 5)));
  const radius = Math.min(10, Math.max(2, Number(formData.get("radius") ?? 5)));
  const featuredPrice = Math.max(0, Number(formData.get("featuredPrice") ?? 2500));

  const values = [
    { key: "transaction_fee_percent", value: fee },
    { key: "default_radius_km", value: radius },
    { key: "featured_creator_price", value: featuredPrice },
  ];
  for (const setting of values) {
    await db
      .insert(platformSettings)
      .values({ key: setting.key, value: setting.value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: platformSettings.key,
        set: { value: setting.value, updatedAt: new Date() },
      });
  }
  await audit(admin.id, "UPDATE_SETTINGS", "platform_settings", "global", values);
  revalidatePath("/admin/settings");
  return { ok: true };
}