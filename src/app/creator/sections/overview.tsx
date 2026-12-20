import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Bot, Briefcase, Compass, Send, Star, Wallet } from "lucide-react";
import { db } from "@/db";
import { campaignApplications, campaigns, deals, paymentTransactions, wallets } from "@/db/schema";
import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { EarningsChart } from "@/components/charts";
import { CampaignCard } from "@/components/dashboard-shared";
import { formatMoney } from "@/lib/utils";
import type { CreatorContext } from "@/app/creator/context";

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function CreatorOverview({ user, creatorProfile }: CreatorContext) {
  const [applicationRows, dealRows, wallet, transactions, openCampaigns] = await Promise.all([
    db.query.campaignApplications.findMany({ where: eq(campaignApplications.creatorId, user.id) }),
    db.query.deals.findMany({ where: eq(deals.creatorId, user.id) }),
    db.query.wallets.findFirst({ where: eq(wallets.userId, user.id) }),
    db.query.paymentTransactions.findMany({ where: eq(paymentTransactions.userId, user.id) }),
    db.query.campaigns.findMany({ where: eq(campaigns.status, "OPEN"), orderBy: [desc(campaigns.createdAt)], limit: 3 }),
  ]);
  const activeDeals = dealRows.filter((deal) => !["RELEASED", "REFUNDED", "DRAFT"].includes(deal.status));
  const now = new Date();
  const chartData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const amount = transactions
      .filter((row) => row.type === "ESCROW_RELEASE" && new Date(row.createdAt).getMonth() === date.getMonth() && new Date(row.createdAt).getFullYear() === date.getFullYear())
      .reduce((sum, row) => sum + row.amount, 0);
    return { month: monthLabels[date.getMonth()], amount };
  });

  return (
    <>
      <PageHeader
        title={`Hi ${user.name.split(" ")[0]}, ready to create?`}
        description={creatorProfile?.location ? `Your profile is live in ${creatorProfile.location}.` : "Complete your profile to appear in local discovery."}
        action={
          <>
            <Link href="/creator/campaigns"><Button variant="outline"><Compass className="h-4 w-4" /> Find campaigns</Button></Link>
            <Link href="/creator/ai-checker"><Button><Bot className="h-4 w-4" /> Check content</Button></Link>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Available earnings" value={formatMoney(wallet?.availableBalance ?? 0)} hint={`${formatMoney(wallet?.pendingBalance ?? 0)} pending`} icon={<Wallet className="h-5 w-5" />} tone="green" />
        <StatCard label="Total earnings" value={formatMoney(wallet?.totalEarnings ?? 0)} hint={`${formatMoney(wallet?.totalWithdrawn ?? 0)} withdrawn`} icon={<Star className="h-5 w-5" />} tone="blue" />
        <StatCard label="Active deals" value={String(activeDeals.length)} hint={`${dealRows.length} total`} icon={<Briefcase className="h-5 w-5" />} tone="purple" />
        <StatCard label="Applications" value={String(applicationRows.length)} hint={`${applicationRows.filter((row) => row.status === "INVITED").length} invitations`} icon={<Send className="h-5 w-5" />} tone="sky" />
      </div>
      {!creatorProfile?.verified ? (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Verification pending</p>
          <p className="mt-1 text-amber-800">Your social metrics are labelled self-reported until an admin verifies them. Keep your handles and location up to date.</p>
        </div>
      ) : null}
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader><CardTitle>Earnings over time</CardTitle></CardHeader>
          <CardContent><EarningsChart data={chartData} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Profile snapshot</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Followers</span><span className="font-semibold">{creatorProfile?.followerCount.toLocaleString() ?? 0}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Engagement</span><span className="font-semibold">{creatorProfile?.engagementRate ?? 0}%</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Rating</span><span className="font-semibold">{creatorProfile?.rating.toFixed(1) ?? "0.0"} ★</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Starting price</span><span className="font-semibold">{formatMoney(creatorProfile?.priceMin ?? 0)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Availability</span><span className="font-semibold">{creatorProfile?.availability ?? "AVAILABLE"}</span></div>
            <Link href="/creator/profile"><Button variant="outline" className="mt-2 w-full">Edit profile</Button></Link>
          </CardContent>
        </Card>
      </div>
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Campaigns for you</h2>
          <Link href="/creator/campaigns" className="text-sm font-medium text-blue-700 hover:underline">Browse all</Link>
        </div>
        {openCampaigns.length === 0 ? (
          <EmptyState title="No open campaigns" description="Check back soon for new local business briefs." />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {openCampaigns.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} href="/creator/campaigns" />
            ))}
          </div>
        )}
      </div>
    </>
  );
}