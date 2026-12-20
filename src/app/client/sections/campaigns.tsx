import Link from "next/link";
import { desc, eq, inArray } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/db";
import { campaignApplications, campaigns } from "@/db/schema";
import { Button, Card, CardContent, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { CampaignForm, ApplicationActions, CreateDealForm } from "@/components/campaign-forms";
import { CampaignCard } from "@/components/dashboard-shared";
import { formatMoney } from "@/lib/utils";
import { param, type ClientSectionProps } from "@/app/client/types";

export async function CampaignsSection({ user, id }: ClientSectionProps) {
  if (id === "new") {
    return (
      <>
        <PageHeader title="Create campaign" description="Publish a clear brief to attract relevant nearby creators." action={<Link href="/client/campaigns"><Button variant="outline">Back to campaigns</Button></Link>} />
        <Card className="max-w-4xl"><CardContent><CampaignForm /></CardContent></Card>
      </>
    );
  }
  const rows = await db.query.campaigns.findMany({
    where: eq(campaigns.clientId, user.id),
    orderBy: [desc(campaigns.createdAt)],
    with: { applications: true },
  });
  return (
    <>
      <PageHeader
        title="Campaigns"
        description="Manage briefs, budgets and creator applications."
        action={<Link href="/client/campaigns/new"><Button><Plus className="h-4 w-4" /> Create campaign</Button></Link>}
      />
      {rows.length === 0 ? (
        <EmptyState title="No campaigns yet" description="Create your first campaign to start receiving creator proposals." action={<Link href="/client/campaigns/new"><Button>Create campaign</Button></Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} href={`/client/applications?campaign=${campaign.id}`} applicationCount={campaign.applications.length} />
          ))}
        </div>
      )}
    </>
  );
}

export async function ApplicationsSection({ user, query }: ClientSectionProps) {
  const myCampaigns = await db.query.campaigns.findMany({
    where: eq(campaigns.clientId, user.id),
    columns: { id: true },
  });
  const campaignIds = myCampaigns.map((campaign) => campaign.id);
  const applicationRows = campaignIds.length
    ? await db.query.campaignApplications.findMany({
        where: inArray(campaignApplications.campaignId, campaignIds),
        with: { campaign: true, creator: { with: { creatorProfile: true } } },
        orderBy: [desc(campaignApplications.createdAt)],
      })
    : [];
  const campaignFilter = param(query.campaign);
  const visible = campaignFilter
    ? applicationRows.filter((row) => row.campaignId === campaignFilter)
    : applicationRows;

  return (
    <>
      <PageHeader title="Applications" description="Review proposals, shortlist creators and accept the right fit." />
      {visible.length === 0 ? (
        <EmptyState title="No applications yet" description="Share your campaign with nearby creators or invite matches from discovery." action={<Link href="/client/discover"><Button>Discover creators</Button></Link>} />
      ) : (
        <div className="space-y-4">
          {visible.map((application) => (
            <Card key={application.id}>
              <CardContent>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                      {application.creator.name.split(" ").map((part) => part[0]).join("")}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-slate-900">{application.creator.name}</p>
                        <StatusBadge status={application.status} />
                      </div>
                      <p className="text-xs text-slate-500">
                        {application.campaign.title} · {application.creator.creatorProfile?.followerCount.toLocaleString() ?? 0} followers · {application.creator.creatorProfile?.engagementRate ?? 0}% engagement
                      </p>
                      <p className="mt-2 max-w-2xl text-sm text-slate-600">{application.proposal}</p>
                      <p className="mt-2 text-sm font-semibold text-slate-900">Proposed: {formatMoney(application.price)}</p>
                    </div>
                  </div>
                  <div className="shrink-0 space-y-3">
                    {application.status === "PENDING" || application.status === "SHORTLISTED" ? (
                      <ApplicationActions applicationId={application.id} />
                    ) : null}
                    {application.status === "ACCEPTED" ? (
                      <CreateDealForm creatorId={application.creatorId} campaignId={application.campaignId} defaultTitle={`${application.campaign.title} — ${application.creator.name}`} defaultAmount={application.price} />
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}