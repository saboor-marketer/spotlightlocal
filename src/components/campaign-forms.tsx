"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Send, UserPlus } from "lucide-react";
import { Button, ErrorMessage, Field, Input, Select, Textarea } from "@/components/ui";
import type { ActionState } from "@/lib/auth-actions";
import {
  applyCampaignAction,
  createCampaignAction,
  inviteCreatorAction,
  respondInvitationAction,
  updateApplicationAction,
} from "@/lib/campaign-actions";
import { createDealAction } from "@/lib/deal-actions";
import { NICHES, PLATFORMS } from "@/lib/utils";

export function CampaignForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createCampaignAction,
    {}
  );
  useEffect(() => {
    if (state.ok && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Campaign title" htmlFor="title">
          <Input id="title" name="title" required placeholder="Weekend Brunch Launch" />
        </Field>
        <Field label="Required platform" htmlFor="platform">
          <Select id="platform" name="platform" defaultValue="Instagram">
            {PLATFORMS.map((platform) => (
              <option key={platform}>{platform}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Campaign description" htmlFor="description">
        <Textarea id="description" name="description" rows={3} required placeholder="Describe the collaboration, experience and content you need." />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Marketing objective" htmlFor="objective">
          <Input id="objective" name="objective" placeholder="Drive 100+ visits in the first month" />
        </Field>
        <Field label="Target audience" htmlFor="targetAudience">
          <Input id="targetAudience" name="targetAudience" placeholder="Food lovers aged 20–35 nearby" />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Preferred niche" htmlFor="niche">
          <Select id="niche" name="niche" defaultValue="Food">
            {NICHES.map((niche) => (
              <option key={niche}>{niche}</option>
            ))}
          </Select>
        </Field>
        <Field label="Budget (PKR)" htmlFor="budget">
          <Input id="budget" name="budget" type="number" min={1000} step={500} defaultValue={10000} required />
        </Field>
        <Field label="Payment model" htmlFor="paymentModel">
          <Select id="paymentModel" name="paymentModel" defaultValue="FIXED">
            <option value="FIXED">Fixed per post</option>
            <option value="COMMISSION">Commission / performance</option>
            <option value="HYBRID">Hybrid</option>
          </Select>
        </Field>
      </div>
      <Field label="Deliverables" htmlFor="deliverables">
        <Textarea id="deliverables" name="deliverables" rows={2} placeholder="1 Instagram Reel (30–45s) + 3 Stories with location tag" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Deadline" htmlFor="deadline">
          <Input id="deadline" name="deadline" type="date" />
        </Field>
        <Field label="Creator radius (km)" htmlFor="radiusKm">
          <Input id="radiusKm" name="radiusKm" type="number" min={2} max={10} defaultValue={5} />
        </Field>
      </div>
      <ErrorMessage message={state.error} />
      <Button type="submit" disabled={pending} size="lg">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Publish campaign
      </Button>
    </form>
  );
}

export function ApplyForm({ campaignId, suggestedPrice }: { campaignId: string; suggestedPrice?: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    applyCampaignAction,
    {}
  );
  if (state.ok) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
        <CheckCircle2 className="h-4 w-4" /> Application submitted
      </p>
    );
  }
  return (
    <form action={action} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <input type="hidden" name="campaignId" value={campaignId} />
      <Field label="Your proposal" htmlFor={`proposal-${campaignId}`}>
        <Textarea id={`proposal-${campaignId}`} name="proposal" rows={3} required placeholder="Explain your content idea, audience fit and why you're a great match." />
      </Field>
      <Field label="Proposed price (PKR)" htmlFor={`price-${campaignId}`}>
        <Input id={`price-${campaignId}`} name="price" type="number" min={500} defaultValue={suggestedPrice ?? 5000} required />
      </Field>
      <ErrorMessage message={state.error} />
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Submit application
      </Button>
    </form>
  );
}

export function InviteButton({
  creatorId,
  campaigns,
}: {
  creatorId: string;
  campaigns: Array<{ id: string; title: string }>;
}) {
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  if (campaigns.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Select
        value={campaignId}
        onChange={(event) => setCampaignId(event.target.value)}
        className="sm:max-w-48"
        aria-label="Select campaign"
      >
        {campaigns.map((campaign) => (
          <option key={campaign.id} value={campaign.id}>{campaign.title}</option>
        ))}
      </Select>
      <Button
        size="sm"
        variant="secondary"
        disabled={pending || !campaignId}
        onClick={() =>
          startTransition(async () => {
            const result = await inviteCreatorAction(campaignId, creatorId);
            setMessage(result.error ?? "Invitation sent");
          })
        }
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
        Invite
      </Button>
      {message ? <span className="self-center text-xs text-slate-500">{message}</span> : null}
    </div>
  );
}

export function InvitationActions({ applicationId }: { applicationId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const respond = (accept: boolean) =>
    startTransition(async () => {
      const result = await respondInvitationAction(applicationId, accept);
      if (result.error) setError(result.error);
      else router.refresh();
    });
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="success" disabled={pending} onClick={() => respond(true)}>
        Accept invitation
      </Button>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => respond(false)}>
        Decline
      </Button>
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </div>
  );
}

export function ApplicationActions({ applicationId }: { applicationId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const update = (status: string) =>
    startTransition(async () => {
      const result = await updateApplicationAction(applicationId, status);
      if (result.error) setError(result.error);
    });
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => update("SHORTLISTED")}>
        Shortlist
      </Button>
      <Button size="sm" variant="success" disabled={pending} onClick={() => update("ACCEPTED")}>
        Accept & create deal
      </Button>
      <Button size="sm" variant="outline" disabled={pending} onClick={() => update("REJECTED")}>
        Decline
      </Button>
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </div>
  );
}

export function CreateDealForm({
  creatorId,
  campaignId,
  defaultTitle,
  defaultAmount,
}: {
  creatorId: string;
  campaignId?: string | null;
  defaultTitle: string;
  defaultAmount: number;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createDealAction,
    {}
  );
  useEffect(() => {
    if (state.ok && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="creatorId" value={creatorId} />
      {campaignId ? <input type="hidden" name="campaignId" value={campaignId} /> : null}
      <Field label="Deal title" htmlFor={`deal-title-${creatorId}`}>
        <Input id={`deal-title-${creatorId}`} name="title" defaultValue={defaultTitle} required />
      </Field>
      <Field label="Agreed amount (PKR)" htmlFor={`deal-amount-${creatorId}`}>
        <Input id={`deal-amount-${creatorId}`} name="amount" type="number" min={500} defaultValue={defaultAmount} required />
      </Field>
      <ErrorMessage message={state.error} />
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Create deal
      </Button>
    </form>
  );
}