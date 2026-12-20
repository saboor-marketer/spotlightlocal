"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button, ErrorMessage, Field, Input, Textarea } from "@/components/ui";
import type { ActionState } from "@/lib/auth-actions";
import { resolveDisputeAction, setUserStatusAction, updateSettingsAction, verifyCreatorAction } from "@/lib/admin-actions";

export function UserStatusButton({ userId, status }: { userId: string; status: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      size="sm"
      variant={status === "ACTIVE" ? "outline" : "success"}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setUserStatusAction(userId, status === "ACTIVE" ? "SUSPENDED" : "ACTIVE");
          router.refresh();
        })
      }
    >
      {status === "ACTIVE" ? "Suspend" : "Reactivate"}
    </Button>
  );
}

export function VerifyButtons({ userId, verified }: { userId: string; verified: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant={verified ? "outline" : "success"}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await verifyCreatorAction(userId, !verified);
            router.refresh();
          })
        }
      >
        <ShieldCheck className="h-4 w-4" />
        {verified ? "Revoke verification" : "Verify creator"}
      </Button>
    </div>
  );
}

export function DisputeResolveForm({ disputeId }: { disputeId: string }) {
  const [resolution, setResolution] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const resolve = (action: "RELEASE" | "REFUND") =>
    startTransition(async () => {
      const result = await resolveDisputeAction(disputeId, action, resolution);
      if (result.error) setError(result.error);
      else router.refresh();
    });
  return (
    <div className="space-y-2">
      <Textarea rows={2} value={resolution} onChange={(event) => setResolution(event.target.value)} placeholder="Resolution note for both parties" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="success" disabled={pending} onClick={() => resolve("RELEASE")}>Release to creator</Button>
        <Button size="sm" variant="danger" disabled={pending} onClick={() => resolve("REFUND")}>Refund business</Button>
      </div>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}

export function SettingsForm({ fee, radius, featuredPrice }: { fee: number; radius: number; featuredPrice: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateSettingsAction, {});
  const router = useRouter();
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Transaction fee (%)" htmlFor="fee">
          <Input id="fee" name="fee" type="number" min={0} max={30} defaultValue={fee} />
        </Field>
        <Field label="Default discovery radius (km)" htmlFor="radius">
          <Input id="radius" name="radius" type="number" min={2} max={10} defaultValue={radius} />
        </Field>
        <Field label="Featured placement (PKR/week)" htmlFor="featuredPrice">
          <Input id="featuredPrice" name="featuredPrice" type="number" min={0} defaultValue={featuredPrice} />
        </Field>
      </div>
      <ErrorMessage message={state.error} />
      {state.ok ? <p className="text-sm font-medium text-emerald-600">Settings saved.</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Save platform settings
      </Button>
    </form>
  );
}