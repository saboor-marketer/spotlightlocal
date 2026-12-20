import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Briefcase, Compass, Megaphone, Plus, Users, Wallet } from "lucide-react";
import { db } from "@/db";
import { campaigns, deals, wallets } from "@/db/schema";
import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { CampaignChart } from "@/components/charts";
import { CampaignCard, DealCard } from "@/components/dashboard-shared";
import { formatMoney } from "@/lib/utils";
import type { ClientSectionProps } from "@/app/client/types";

export async function OverviewSection({ user }: ClientSectionProps) {
  const [campaignRows, dealRows, wallet] = await Promise.all([
    db.query.campaigns.findMany({
      where: eq(campaigns.clientId, user.id),
      with: { applications: true },
      orderBy: [desc(campaigns.createdAt)],
    }),
    db.query.deals.findMany({
      where: eq(deals.clientId, user.id),
      with: { creator: true },
      orderBy: [desc(deals.createdAt)],
    }),
    db.query.wallets.findFirst({ where: eq(wallets.userId, user.id) }),
  ]);
  const applicationCount = campaignRows.reduce((sum, row) => sum + row.applications.length, 0);
  const activeDeals = dealRows.filter((deal) => !["RELEASED", "REFUNDED", "DRAFT"].includes(deal.status));

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Here's what's happening across your local creator campaigns."
        action={
          <>
            <Link href="/client/discover"><Button variant="outline"><Compass className="h-4 w-4" /> Find creators</Button></Link>
            <Link href="/client/campaigns/new"><Button><Plus className="h-4 w-4" /> New campaign</Button></Link>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active campaigns" value={String(campaignRows.filter((row) => row.status === "OPEN").length)} hint={`${campaignRows.length} total`} icon={<Megaphone className="h-5 w-5" />} tone="blue" />
        <StatCard label="Applications" value={String(applicationCount)} hint="Across all campaigns" icon={<Users className="h-5 w-5" />} tone="sky" />
        <StatCard label="Active deals" value={String(activeDeals.length)} hint={`${dealRows.length} total`} icon={<Briefcase className="h-5 w-5" />} tone="purple" />
        <StatCard label="Mock escrow balance" value={formatMoney(wallet?.escrowBalance ?? 0)} hint={`${formatMoney(wallet?.availableBalance ?? 0)} available`} icon={<Wallet className="h-5 w-5" />} tone="green" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader><CardTitle>Applications by campaign</CardTitle></CardHeader>
          <CardContent>
            {campaignRows.length === 0 ? (
              <EmptyState title="No campaign data yet" description="Create a campaign to see application analytics." />
            ) : (
              <CampaignChart data={campaignRows.map((row) => ({ name: row.title.length > 16 ? `${row.title.slice(0, 16)}…` : row.title, applications: row.applications.length }))} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Quick actions</CardTitle></CardHeader>
          <CardContent className="space-x-0 space-y-2">
            {[
              ["/client/discover", "Discover nearby creators"],
              ["/client/applications", "Review applications"],
              ["/client/escrow", "Add demo escrow funds"],
              ["/client/subscription", "Manage subscription"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                {label}<Compass className="h-4 w-4" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent campaigns</h2>
            <Link href="/client/campaigns" className="text-sm font-medium text-blue-700 hover:underline">View all</Link>
          </div>
          {campaignRows.length === 0 ? (
            <EmptyState title="Launch your first campaign" description="Tell creators what you need and start receiving proposals." action={<Link href="/client/campaigns/new"><Button>Create campaign</Button></Link>} />
          ) : (
            <div className="space-y-3">
              {campaignRows.slice(0, 2).map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} href={`/client/applications?campaign=${campaign.id}`} applicationCount={campaign.applications.length} />
              ))}
            </div>
          )}
        </div>
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent deals</h2>
            <Link href="/client/deals" className="text-sm font-medium text-blue-700 hover:underline">View all</Link>
          </div>
          {dealRows.length === 0 ? (
            <EmptyState title="No deals yet" description="Accept a creator proposal to create your first deal." action={<Link href="/client/applications"><Button>Review applications</Button></Link>} />
          ) : (
            <div className="space-y-3">
              {dealRows.slice(0, 2).map((deal) => (
                <DealCard key={deal.id} deal={deal} href={`/client/deals/${deal.id}`} otherParty={deal.creator.name} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}