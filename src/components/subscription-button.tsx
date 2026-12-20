"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui";
import { subscribeAction } from "@/lib/auth-actions";

export function SubscribeButton({
  plan,
  current,
}: {
  plan: string;
  current: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  if (current) {
    return (
      <Button variant="outline" className="w-full" disabled>
        Current plan
      </Button>
    );
  }
  return (
    <div>
      <Button
        className="w-full"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await subscribeAction(plan);
            if (result.error) setMessage(result.error);
            else router.refresh();
          })
        }
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {plan === "PRO" ? "Upgrade to Pro" : "Switch to Free"}
      </Button>
      {message ? <p className="mt-2 text-xs text-rose-600">{message}</p> : null}
    </div>
  );
}