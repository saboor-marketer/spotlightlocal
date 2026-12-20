"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  ledgerEntries,
  ledgerTransactions,
  paymentTransactions,
  wallets,
  withdrawalRequests,
} from "@/db/schema";
import { audit, ensureWallet, requireRole } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { formatMoney } from "@/lib/utils";
import type { ActionState } from "@/lib/auth-actions";

export async function addDemoFundsAction(amount: number) {
  const user = await requireRole("CLIENT");
  const value = Math.min(500000, Math.max(1000, Math.round(amount)));
  await ensureWallet(user.id);
  const wallet = await db.query.wallets.findFirst({
    where: eq(wallets.userId, user.id),
  });
  if (!wallet) return { error: "Wallet unavailable" };

  await db.transaction(async (tx) => {
    await tx
      .update(wallets)
      .set({
        availableBalance: wallet.availableBalance + value,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, wallet.id));
    const reference = `topup-${user.id}-${Date.now()}`;
    const [transaction] = await tx
      .insert(ledgerTransactions)
      .values({
        reference,
        type: "DEMO_TOPUP",
        amount: value,
        meta: { mock: true },
      })
      .returning();
    await tx.insert(ledgerEntries).values({
      transactionId: transaction.id,
      accountId: wallet.id,
      direction: "CREDIT",
      amount: value,
    });
    await tx.insert(paymentTransactions).values({
      userId: user.id,
      type: "DEMO_TOPUP",
      amount: value,
      method: "MOCK_ESCROW",
      reference,
    });
  });
  await audit(user.id, "DEMO_TOPUP", "wallet", wallet.id, { amount: value, mock: true });
  revalidatePath("/client/escrow");
  return { ok: true };
}

export async function requestWithdrawalAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireRole("CREATOR");
  const amount = Math.round(Number(formData.get("amount") ?? 0));
  const method = String(formData.get("method") ?? "EASYPAISA");
  const accountName = String(formData.get("accountName") ?? "").trim();
  const accountNumber = String(formData.get("accountNumber") ?? "").trim();
  if (!["EASYPAISA", "JAZZCASH", "BANK_TRANSFER"].includes(method)) {
    return { error: "Select a supported payout method" };
  }
  if (!Number.isFinite(amount) || amount < 500) {
    return { error: "Minimum withdrawal is PKR 500" };
  }
  if (accountName.length < 2 || accountNumber.length < 4) {
    return { error: "Enter valid payout account details" };
  }

  await ensureWallet(user.id);
  const wallet = await db.query.wallets.findFirst({
    where: eq(wallets.userId, user.id),
  });
  if (!wallet || wallet.availableBalance < amount) {
    return { error: "Withdrawal exceeds your available balance" };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(wallets)
      .set({
        availableBalance: wallet.availableBalance - amount,
        pendingBalance: wallet.pendingBalance + amount,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, wallet.id));
    await tx.insert(withdrawalRequests).values({
      creatorId: user.id,
      amount,
      method,
      accountDetails: { accountName, accountNumber },
      status: "PENDING",
    });
    const reference = `withdraw-${user.id}-${Date.now()}`;
    const [transaction] = await tx
      .insert(ledgerTransactions)
      .values({
        reference,
        type: "WITHDRAWAL_REQUEST",
        amount,
        meta: { method, mock: true },
      })
      .returning();
    await tx.insert(ledgerEntries).values([
      {
        transactionId: transaction.id,
        accountId: wallet.id,
        direction: "DEBIT",
        amount,
      },
      {
        transactionId: transaction.id,
        accountId: `payout:${method}`,
        direction: "CREDIT",
        amount,
      },
    ]);
    await tx.insert(paymentTransactions).values({
      userId: user.id,
      type: "WITHDRAWAL",
      amount,
      method,
      status: "PENDING",
      reference,
    });
  });

  await audit(user.id, "REQUEST_WITHDRAWAL", "withdrawal", user.id, { amount, mock: true });
  revalidatePath("/creator/wallet");
  return { ok: true };
}

export async function processWithdrawalAction(
  withdrawalId: string,
  status: "PROCESSING" | "COMPLETED" | "REJECTED" | "FAILED"
) {
  const admin = await requireRole("ADMIN");
  const withdrawal = await db.query.withdrawalRequests.findFirst({
    where: eq(withdrawalRequests.id, withdrawalId),
  });
  if (!withdrawal) return { error: "Withdrawal not found" };
  if (["COMPLETED", "REJECTED", "FAILED"].includes(withdrawal.status)) {
    return { error: "This withdrawal has already been processed" };
  }

  await ensureWallet(withdrawal.creatorId);
  await db.transaction(async (tx) => {
    const wallet = await tx.query.wallets.findFirst({
      where: eq(wallets.userId, withdrawal.creatorId),
    });
    if (!wallet) throw new Error("Creator wallet missing");

    if (status === "COMPLETED") {
      await tx
        .update(wallets)
        .set({
          pendingBalance: Math.max(0, wallet.pendingBalance - withdrawal.amount),
          totalWithdrawn: wallet.totalWithdrawn + withdrawal.amount,
          updatedAt: new Date(),
        })
        .where(eq(wallets.id, wallet.id));
    } else if (status === "REJECTED" || status === "FAILED") {
      await tx
        .update(wallets)
        .set({
          pendingBalance: Math.max(0, wallet.pendingBalance - withdrawal.amount),
          availableBalance: wallet.availableBalance + withdrawal.amount,
          updatedAt: new Date(),
        })
        .where(eq(wallets.id, wallet.id));
    }

    await tx
      .update(withdrawalRequests)
      .set({ status, processedAt: new Date() })
      .where(eq(withdrawalRequests.id, withdrawalId));
  });

  await notify(
    withdrawal.creatorId,
    `Withdrawal ${status.toLowerCase()}`,
    `${formatMoney(withdrawal.amount)} via ${withdrawal.method.replace("_", " ")} is ${status.toLowerCase()}.`,
    "/creator/wallet"
  );
  await audit(admin.id, "PROCESS_WITHDRAWAL", "withdrawal", withdrawalId, { status });
  revalidatePath("/admin/withdrawals");
  revalidatePath("/creator/wallet");
  return { ok: true };
}