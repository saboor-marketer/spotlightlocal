import { desc, eq } from "drizzle-orm";
import { BadgeCheck, Briefcase, Megaphone, Scale, ShieldCheck, Users, Wallet } from "lucide-react";
import { db } from "@/db";
import { aiReviews, campaigns, creatorProfiles, deals, disputes, users, wallets, withdrawalRequests } from "@/db/schema";
import { Badge, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/ui";
import { AdminChart } from "@/components/charts";
import { UserStatusButton, VerifyButtons } from "@/components/admin-forms";
import { formatDate, formatMoney } from "@/lib/utils";

export async function AdminOverview() {
  const [userRows, creatorRows, campaignRows, dealRows, walletRows, disputeRows, withdrawalRows, aiRows] = await Promise.all([
    db.query.users.findMany(),
    db.query.creatorProfiles.findMany(),
    db.query.campaigns.findMany(),
    db.query.deals.findMany(),
    db.query.wallets.findMany(),
    db.query.disputes.findMany(),
    db.query.withdrawalRequests.findMany(),
    db.query.aiReviews.findMany(),
  ]);
  const escrowHeld = walletRows.reduce((sum, wallet) => sum + wallet.escrowBalance, 0);
  return (
    <>
      <PageHeader title="Platform overview" description="Monitor marketplace health, trust, escrow and moderation queues." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={String(userRows.length)} hint={`${creatorRows.length} creators`} icon={<Users className="h-5 w-5" />} tone="blue" />
        <StatCard label="Campaigns" value={String(campaignRows.length)} hint={`${campaignRows.filter((row) => row.status === "OPEN").length} open`} icon={<Megaphone className="h-5 w-5" />} tone="sky" />
        <StatCard label="Deals" value={String(dealRows.length)} hint={`${dealRows.filter((row) => row.status === "DISPUTED").length} disputed`} icon={<Briefcase className="h-5 w-5" />} tone="purple" />
        <StatCard label="Mock escrow held" value={formatMoney(escrowHeld)} icon={<Wallet className="h-5 w-5" />} tone="green" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader><CardTitle>Marketplace activity</CardTitle></CardHeader>
          <CardContent>
            <AdminChart data={[
              { name: "Users", value: userRows.length },
              { name: "Campaigns", value: campaignRows.length },
              { name: "Deals", value: dealRows.length },
              { name: "AI reviews", value: aiRows.length },
              { name: "Withdrawals", value: withdrawalRows.length },
              { name: "Disputes", value: disputeRows.length },
            ]} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Needs attention</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {[
              ["/admin/verification", `${creatorRows.filter((row) => !row.verified).length} creators awaiting verification`, BadgeCheck],
              ["/admin/withdrawals", `${withdrawalRows.filter((row) => row.status === "PENDING").length} pending withdrawals`, Wallet],
              ["/admin/disputes", `${disputeRows.filter((row) => row.status === "OPEN").length} open disputes`, Scale],
              ["/admin/ai-moderation", `${aiRows.filter((row) => (Array.isArray(row.safetyFlags) ? row.safetyFlags.length : 0) > 0).length} AI reviews with safety flags`, ShieldCheck],
            ].map(([href, label, Icon]) => (
              <a key={String(href)} href={String(href)} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50">
                <span className="flex items-center gap-2"><Icon className="h-4 w-4 text-blue-600" />{String(label)}</span>
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export async function AdminUsers() {
  const rows = await db.query.users.findMany({ orderBy: [desc(users.createdAt)] });
  return (
    <>
      <PageHeader title="User management" description="View all accounts, roles and account status. Passwords are never displayed." />
      <Card>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-xs uppercase text-slate-500"><th className="pb-3">User</th><th className="pb-3">Role</th><th className="pb-3">Status</th><th className="pb-3">Joined</th><th className="pb-3 text-right">Action</th></tr></thead>
            <tbody>
              {rows.map((user) => (
                <tr key={user.id} className="border-b border-slate-50">
                  <td className="py-3"><p className="font-medium text-slate-900">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></td>
                  <td className="py-3"><Badge tone={user.role === "ADMIN" ? "purple" : user.role === "CREATOR" ? "sky" : "blue"}>{user.role}</Badge></td>
                  <td className="py-3"><StatusBadge status={user.status} /></td>
                  <td className="py-3 text-slate-500">{formatDate(user.createdAt)}</td>
                  <td className="py-3 text-right">{user.role !== "ADMIN" ? <UserStatusButton userId={user.id} status={user.status} /> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </>
  );
}

export async function AdminVerification() {
  const rows = await db.query.creatorProfiles.findMany({
    with: { user: true, socialAccounts: true },
    orderBy: [desc(creatorProfiles.createdAt)],
  });
  return (
    <>
      <PageHeader title="Creator verification" description="Review social profiles and metrics. Verification is only granted after admin review." />
      <div className="space-y-4">
        {rows.map((creator) => (
          <Card key={creator.id}>
            <CardContent>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{creator.displayName}</p>
                    {creator.verified ? <Badge tone="green"><BadgeCheck className="h-3 w-3" /> Verified</Badge> : <Badge tone="amber">Pending review</Badge>}
                  </div>
                  <p className="text-sm text-slate-500">{creator.user.email} · {creator.location || "No location"}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
                    <span>{creator.followerCount.toLocaleString()} followers</span>
                    <span>{creator.engagementRate}% engagement</span>
                    <span>{creator.niches || "No niches"}</span>
                    <span>{creator.instagram ?? creator.tiktok ?? creator.youtube ?? "No social handle"}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {creator.socialAccounts.length} social account(s) recorded · {creator.completedDeals} completed deals
                  </p>
                </div>
                <VerifyButtons userId={creator.userId} verified={creator.verified} />
              </div>
            </CardContent>
          </Card>
        ))}
        {rows.length === 0 ? <EmptyState title="No creator profiles" description="Creators appear here after registration and onboarding." /> : null}
      </div>
    </>
  );
}

export async function AdminCampaigns() {
  const rows = await db.query.campaigns.findMany({
    with: { client: { with: { clientProfile: true } }, applications: true },
    orderBy: [desc(campaigns.createdAt)],
  });
  return (
    <>
      <PageHeader title="Campaign monitoring" description="Review all business briefs, budgets and application activity." />
      <Card>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-xs uppercase text-slate-500"><th className="pb-3">Campaign</th><th className="pb-3">Business</th><th className="pb-3">Platform</th><th className="pb-3">Budget</th><th className="pb-3">Applications</th><th className="pb-3">Status</th><th className="pb-3">Created</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-50">
                  <td className="py-3"><p className="font-medium text-slate-900">{row.title}</p><p className="text-xs text-slate-500">{row.niche} · {row.paymentModel}</p></td>
                  <td className="py-3 text-slate-600">{row.client.clientProfile?.businessName ?? row.client.name}</td>
                  <td className="py-3 text-slate-600">{row.platform}</td>
                  <td className="py-3 font-medium">{formatMoney(row.budget)}</td>
                  <td className="py-3 text-slate-600">{row.applications.length}</td>
                  <td className="py-3"><StatusBadge status={row.status} /></td>
                  <td className="py-3 text-slate-500">{formatDate(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </>
  );
}