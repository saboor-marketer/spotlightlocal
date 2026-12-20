"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  UploadCloud,
  Wallet,
} from "lucide-react";
import { Button, ErrorMessage, Field, Input, Textarea } from "@/components/ui";
import type { ActionState } from "@/lib/auth-actions";
import {
  approveDealAction,
  fundDealAction,
  raiseDisputeAction,
  requestRevisionAction,
  sendMessageAction,
  submitDeliverableAction,
} from "@/lib/deal-actions";
import { formatDate } from "@/lib/utils";

export function DealTimeline({ status }: { status: string }) {
  const steps = [
    { key: "DRAFT", label: "Terms agreed" },
    { key: "FUNDED_ESCROW", label: "Escrow funded" },
    { key: "IN_REVIEW", label: "Content review" },
    { key: "APPROVED", label: "Approved" },
    { key: "RELEASED", label: "Paid out" },
  ];
  const effective = status === "REVISION_REQUESTED" ? "IN_REVIEW" : status === "APPROVED" ? "APPROVED" : status;
  const currentIndex = steps.findIndex((step) => step.key === effective);
  const terminal = ["RELEASED", "REFUNDED", "DISPUTED"].includes(status);

  return (
    <div>
      <div className="flex items-center">
        {steps.map((step, index) => {
          const complete =
            terminal && status !== "DISPUTED" ? index <= steps.length - 1 : currentIndex >= index;
          const active = currentIndex === index && !terminal;
          return (
            <div key={step.key} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                    complete
                      ? "border-blue-700 bg-blue-700 text-white"
                      : active
                        ? "border-blue-600 bg-white text-blue-700"
                        : "border-slate-200 bg-white text-slate-400"
                  }`}
                >
                  {complete ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                <span className="mt-1.5 hidden text-center text-[11px] text-slate-500 sm:block">{step.label}</span>
              </div>
              {index < steps.length - 1 ? (
                <div className={`mx-1 h-0.5 flex-1 ${complete && currentIndex > index ? "bg-blue-700" : "bg-slate-200"}`} />
              ) : null}
            </div>
          );
        })}
      </div>
      {status === "REVISION_REQUESTED" ? (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <RotateCcw className="h-4 w-4" /> Revision requested. The creator can submit an updated deliverable.
        </p>
      ) : null}
      {status === "DISPUTED" ? (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <AlertTriangle className="h-4 w-4" /> This deal is under admin review.
        </p>
      ) : null}
      {status === "REFUNDED" ? (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-700">
          <RotateCcw className="h-4 w-4" /> Mock escrow was refunded to the business.
        </p>
      ) : null}
    </div>
  );
}

export function SubmitDeliverableForm({ dealId, revisionNote }: { dealId: string; revisionNote?: string | null }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionState, FormData>(
    submitDeliverableAction,
    {}
  );
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);

  if (state.ok) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
        <CheckCircle2 className="h-4 w-4" /> Content submitted for client review.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="dealId" value={dealId} />
      {revisionNote ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <strong>Client requested:</strong> {revisionNote}
        </div>
      ) : null}
      <Field label="Content URL" htmlFor={`url-${dealId}`} hint="Instagram, TikTok, YouTube or a cloud preview link">
        <Input id={`url-${dealId}`} name="url" placeholder="https://..." />
      </Field>
      <Field label="Caption" htmlFor={`caption-${dealId}`}>
        <Textarea id={`caption-${dealId}`} name="caption" rows={3} placeholder="Paste the caption you plan to publish" />
      </Field>
      <Field label="Video script / talking points" htmlFor={`script-${dealId}`}>
        <Textarea id={`script-${dealId}`} name="script" rows={3} placeholder="Hook, key benefits, location mention and CTA" />
      </Field>
      <Field label="Hashtags" htmlFor={`hashtags-${dealId}`}>
        <Input id={`hashtags-${dealId}`} name="hashtags" placeholder="#LahoreEats #LocalGems #YourBrand" />
      </Field>
      <ErrorMessage message={state.error} />
      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
        Submit content for review
      </Button>
    </form>
  );
}

export function MessagePanel({
  dealId,
  currentUserId,
  messages,
}: {
  dealId: string;
  currentUserId: string;
  messages: Array<{ id: string; body: string; senderId: string; senderName: string; createdAt: Date }>;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionState, FormData>(
    sendMessageAction,
    {}
  );
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);
  return (
    <div className="flex h-full flex-col">
      <div className="max-h-80 flex-1 space-y-3 overflow-y-auto p-1">
        {messages.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No messages yet. Start the conversation.</p>
        ) : (
          messages.map((message) => {
            const mine = message.senderId === currentUserId;
            return (
              <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 ${
                  mine ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-800"
                }`}>
                  <p className="text-xs opacity-70">{mine ? "You" : message.senderName} · {formatDate(message.createdAt)}</p>
                  <p className="mt-0.5 text-sm">{message.body}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
      <form action={action} className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
        <input type="hidden" name="dealId" value={dealId} />
        <Input name="body" placeholder="Write a message..." required className="flex-1" />
        <Button type="submit" disabled={pending} aria-label="Send message">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
      <ErrorMessage message={state.error} />
    </div>
  );
}

export function FundEscrowButton({ dealId }: { dealId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  return (
    <div>
      <Button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await fundDealAction(dealId);
            if (result.error) setMessage(result.error);
            else router.refresh();
          })
        }
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
        Fund mock escrow
      </Button>
      {message ? <p className="mt-2 text-xs text-rose-600">{message}</p> : null}
    </div>
  );
}

export function ReviewActions({ dealId }: { dealId: string }) {
  const [pending, startTransition] = useTransition();
  const [revision, setRevision] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="success"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await approveDealAction(dealId);
              if (result.error) setMessage(result.error);
              else router.refresh();
            })
          }
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          Approve & release mock escrow
        </Button>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <label className="text-sm font-medium text-slate-700">Request changes</label>
        <Textarea
          value={revision}
          onChange={(event) => setRevision(event.target.value)}
          rows={2}
          className="mt-1.5"
          placeholder="Be specific about what the creator should change."
        />
        <Button
          size="sm"
          variant="outline"
          className="mt-2"
          disabled={pending || revision.trim().length < 3}
          onClick={() =>
            startTransition(async () => {
              const result = await requestRevisionAction(dealId, revision);
              if (result.error) setMessage(result.error);
              else {
                setRevision("");
                router.refresh();
              }
            })
          }
        >
          <RotateCcw className="h-4 w-4" /> Request revision
        </Button>
      </div>
      {message ? <p className="text-xs text-rose-600">{message}</p> : null}
    </div>
  );
}

export function DisputeButton({ dealId }: { dealId: string }) {
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  if (!open) {
    return (
      <Button variant="ghost" size="sm" className="text-rose-600" onClick={() => setOpen(true)}>
        <AlertTriangle className="h-4 w-4" /> Open dispute
      </Button>
    );
  }
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
      <Textarea
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        rows={2}
        placeholder="Explain what went wrong. An admin will review the deal."
      />
      <div className="mt-2 flex gap-2">
        <Button
          size="sm"
          variant="danger"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await raiseDisputeAction(dealId, reason);
              if (result.error) setMessage(result.error);
              else router.refresh();
            })
          }
        >
          Submit dispute
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
      {message ? <p className="mt-2 text-xs text-rose-600">{message}</p> : null}
    </div>
  );
}