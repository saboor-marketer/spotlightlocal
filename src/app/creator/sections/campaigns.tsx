import { desc, eq } from "drizzle-orm";
import { BadgeCheck, Compass, Send, Star } from "lucide-react";
import { db } from "@/db";
import { campaignApplications, campaigns, creatorReviews } from "@/db/schema";
import { Badge, Card, CardContent, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { ApplyForm, InvitationActions } from "@/components/campaign-forms";
import { formatDate, formatMoney } from "@/lib/utils";
import type { CreatorContext } from "@/app/creator/context";

export async function CreatorCampaigns({ user }: CreatorContext) {
  const [openCampaigns, myApplications] = await Promise.all([
    db.query.campaigns.findMany({
      where: eq(campaigns.status, "OPEN"),
      with: { client: { with: { clientProfile: true } } },
      orderBy: [desc(campaigns.createdAt)],
    }),
    db.query.campaignApplications.findMany({
      where: eq(campaignApplications.creatorId, user.id),
      columns: { campaignId: true, status: true },
    }),
  ]);
  const applicationMap = new Map(myApplications.map((row) => [row.campaignId, row.status]));

  return (
    <>
      <PageHeader title="Discover campaigns" description="Browse open briefs from local businesses and submit your proposal." />
      {openCampaigns.length === 0 ? (
        <EmptyState title="No open campaigns" description="Check back soon for new local business briefs." />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {openCampaigns.map((campaign) => {
            const appliedStatus = applicationMap.get(campaign.id);
            return (
              <Card key={campaign.id} className="flex flex-col">
                <CardContent className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{campaign.title}</p>
                      <p className="text-sm text-slate-500">
                        {campaign.client.clientProfile?.businessName ?? campaign.client.name} · {campaign.client.clientProfile?.address || "Local business"}
                      </p>
                    </div>
                    <Badge tone="blue">{campaign.platform}</Badge>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{campaign.description}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-50 p-2"><span className="block font-semibold text-slate-900">{formatMoney(campaign.budget)}</span>Budget</div>
                    <div className="rounded-lg bg-slate-50 p-2"><span className="block font-semibold text-slate-900">{campaign.paymentModel}</span>Payment</div>
                    <div className="rounded-lg bg-slate-50 p-2"><span className="block font-semibold text-slate-900">{formatDate(campaign.deadline)}</span>Deadline</div>
                  </div>
                  {campaign.deliverables ? (
                    <p className="mt-3 text-xs text-slate-500"><span className="font-semibold text-slate-700">Deliverables:</span> {campaign.deliverables}</p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge tone="sky">{campaign.niche || "Any niche"}</Badge>
                    <Badge tone="slate">{campaign.radiusKm} km radius</Badge>
                  </div>
                  <div className="mt-4">
                    {appliedStatus ? (
                      <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                        <BadgeCheck className="h-4 w-4" /> Application status: <StatusBadge status={appliedStatus} />
                      </div>
                    ) : (
                      <ApplyForm campaignId={campaign.id} />
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export async function CreatorApplications({ user }: CreatorContext) {
  const rows = await db.query.campaignApplications.findMany({
    where: eq(campaignApplications.creatorId, user.id),
    with: { campaign: { with: { client: { with: { clientProfile: true } } } } },
    orderBy: [desc(campaignApplications.createdAt)],
  });
  return (
    <>
      <PageHeader title="My applications" description="Track proposals and pricing you've submitted to local businesses." />
      {rows.length === 0 ? (
        <EmptyState title="No applications yet" description="Browse open campaigns and send your first proposal." action={<a href="/creator/campaigns"><button className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white">Browse campaigns</button></a>} />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={row.id} className="p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{row.campaign.title}</p>
                    <StatusBadge status={row.status} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {row.campaign.client.clientProfile?.businessName ?? row.campaign.client.name} · Applied {formatDate(row.createdAt)}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{row.proposal}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-semibold text-slate-900">{formatMoney(row.price)}</p>
                  <p className="text-xs text-slate-500">Your proposed price</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export async function CreatorInvitations({ user }: CreatorContext) {
  const rows = await db.query.campaignApplications.findMany({
    where: eq(campaignApplications.creatorId, user.id),
    with: { campaign: { with: { client: { with: { clientProfile: true } } } } },
    orderBy: [desc(campaignApplications.createdAt)],
  });
  const invitations = rows.filter((row) => row.status === "INVITED");
  return (
    <>
      <PageHeader title="Invitations" description="Businesses can invite you directly based on your profile and match score." />
      {invitations.length === 0 ? (
        <EmptyState title="No pending invitations" description="When a business invites you to a campaign, it will appear here." />
      ) : (
        <div className="space-y-4">
          {invitations.map((row) => (
            <Card key={row.id}>
              <CardContent>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Send className="h-4 w-4 text-blue-600" />
                      <p className="font-semibold text-slate-900">{row.campaign.title}</p>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {row.campaign.client.clientProfile?.businessName ?? row.campaign.client.name} · {row.campaign.platform} · Budget {formatMoney(row.campaign.budget)}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">{row.campaign.description}</p>
                    <p className="mt-2 text-sm font-medium text-slate-900">Offered starting price: {formatMoney(row.price)}</p>
                  </div>
                  <InvitationActions applicationId={row.id} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export async function CreatorReviews({ user }: CreatorContext) {
  const rows = await db.query.creatorReviews.findMany({
    where: eq(creatorReviews.creatorId, user.id),
    with: { client: true },
    orderBy: [desc(creatorReviews.createdAt)],
  });
  const average = rows.length ? rows.reduce((sum, row) => sum + row.rating, 0) / rows.length : 0;
  return (
    <>
      <PageHeader title="Reviews" description="Feedback from local businesses after completed collaborations." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><p className="text-sm text-slate-500">Average rating</p><p className="mt-2 text-3xl font-semibold">{average.toFixed(1)} ★</p></Card>
        <Card className="p-5"><p className="text-sm text-slate-500">Total reviews</p><p className="mt-2 text-3xl font-semibold">{rows.length}</p></Card>
        <Card className="p-5"><p className="text-sm text-slate-500">5-star reviews</p><p className="mt-2 text-3xl font-semibold">{rows.filter((row) => row.rating === 5).length}</p></Card>
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No reviews yet" description="Complete deals with local businesses to collect ratings and feedback." icon={<Star className="h-8 w-8" />} />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={row.id} className="p-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-slate-900">{row.client.name}</p>
                <span className="text-amber-500">{"★".repeat(row.rating)}</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{row.comment}</p>
              <p className="mt-2 text-xs text-slate-400">{formatDate(row.createdAt)}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export function CreatorCampaignsEmpty() {
  return <Compass className="h-5 w-5" />;
}