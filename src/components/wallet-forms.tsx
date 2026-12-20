"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Plus, Wallet } from "lucide-react";
import { Button, ErrorMessage, Field, Input, Select } from "@/components/ui";
import type { ActionState } from "@/lib/auth-actions";
import { addDemoFundsAction, processWithdrawalAction, requestWithdrawalAction } from "@/lib/wallet-actions";

export function DemoTopUpButton() {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await addDemoFundsAction(100000);
          router.refresh();
        })
      }
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
      Add PKR 100,000 demo funds
    </Button>
  );
}

export function WithdrawalForm({ available }: { available: number }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionState, FormData>(
    requestWithdrawalAction,
    {}
  );
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);
  return (
    <form action={action} className="space-y-4">
      <div className="rounded-xl bg-blue-50 p-4">
        <p className="text-xs text-blue-700">Available balance</p>
        <p className="text-2xl font-semibold text-blue-900">PKR {available.toLocaleString()}</p>
        <p className="mt-1 text-xs text-blue-700">Simulated wallet funds — not real money.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Payout method" htmlFor="method">
          <Select id="method" name="method" defaultValue="EASYPAISA">
            <option value="EASYPAISA">Easypaisa</option>
            <option value="JAZZCASH">JazzCash</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
          </Select>
        </Field>
        <Field label="Amount (PKR)" htmlFor="amount">
          <Input id="amount" name="amount" type="number" min={500} max={available} placeholder="5000" required />
        </Field>
        <Field label="Account holder name" htmlFor="accountName">
          <Input id="accountName" name="accountName" required placeholder="Name on account" />
        </Field>
        <Field label="Mobile / account number" htmlFor="accountNumber">
          <Input id="accountNumber" name="accountNumber" required placeholder="03XX-XXXXXXX" />
        </Field>
      </div>
      <ErrorMessage message={state.error} />
      {state.ok ? (
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-600">
          <CheckCircle2 className="h-4 w-4" /> Withdrawal request submitted for admin review.
        </p>
      ) : null}
      <Button type="submit" disabled={pending || available < 500}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
        Request withdrawal
      </Button>
    </form>
  );
}

export function WithdrawalAdminActions({ withdrawalId }: { withdrawalId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const run = (status: "PROCESSING" | "COMPLETED" | "REJECTED" | "FAILED") =>
    startTransition(async () => {
      const result = await processWithdrawalAction(withdrawalId, status);
      if (result.error) setError(result.error);
      else router.refresh();
    });
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("PROCESSING")}>Processing</Button>
      <Button size="sm" variant="success" disabled={pending} onClick={() => run("COMPLETED")}>Approve & pay</Button>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => run("REJECTED")}>Reject</Button>
      <Button size="sm" variant="danger" disabled={pending} onClick={() => run("FAILED")}>Mark failed</Button>
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </div>
  );
}