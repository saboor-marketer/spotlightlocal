import { desc, eq } from "drizzle-orm";
import { Bot, ShieldAlert } from "lucide-react";
import { db } from "@/db";
import { aiReviews, deals, disputes, ledgerTransactions, platformSettings, withdrawalRequests } from "@/db/schema";
import { Badge, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { TransactionTable } from "@/components/dashboard-shared";
import { DisputeResolveForm, SettingsForm } from "@/components/admin-forms";
import { WithdrawalAdminActions } from "@/components/wallet-forms";
import { formatDate, formatMoney } from "@/lib/utils";

export async function AdminDeals() {
  const rows = await db.query.deals.findMany({
    with: { client: true, creator: true },
    orderBy: [desc(deals.createdAt)],
  });
  return (
    <>
      <PageHeader title="Deal monitoring" description="Track deal states, escrow status and revision workflows across the marketplace." />
      <Card>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-xs uppercase text-slate-500"><th className="pb-3">Deal</th><th className="pb-3">Business</th><th className="pb-3">Creator</th><th className="pb-3">Amount</th><th className="pb-3">Escrow</th><th className="pb-3">Status</th><th className="pb-3">Created</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-50">
                  <td className="py-3 font-medium text-slate-900">{row.title}</td>
                  <td className="py-3 text-slate-600">{row.client.name}</td>
                  <td className="py-3 text-slate-600">{row.creator.name}</td>
                  <td className="py-3 font-medium">{formatMoney(row.amount)}</td>
                  <td className="py-3">{row.escrowFunded ? <Badge tone="green">Funded</Badge> : <Badge tone="slate">Not funded</Badge>}</td>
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

export async function AdminEscrow() {
  const [walletRows, ledger] = await Promise.all([
    db.query.wallets.findMany({ with: { user: true } }),
    db.query.ledgerTransactions.findMany({ orderBy: [desc(ledgerTransactions.createdAt)], limit: 25 }),
  ]);
  const totals = walletRows.reduce(
    (sum, row) => ({
      available: sum.available + row.availableBalance,
      pending: sum.pending + row.pendingBalance,
      escrow: sum.escrow + row.escrowBalance,
      earnings: sum.earnings + row.totalEarnings,
    }),
    { available: 0, pending: 0, escrow: 0, earnings: 0 }
  );
  return (
    <>
      <PageHeader title="Escrow monitoring" description="Simulated ledger and balances. Financial operations are server-side and atomic." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Available balances", totals.available],
          ["Pending balances", totals.pending],
          ["Escrow held", totals.escrow],
          ["Creator earnings", totals.earnings],
        ].map(([label, value]) => (
          <Card key={String(label)} className="p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold">{formatMoney(Number(value))}</p></Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader><CardTitle>Ledger transactions</CardTitle></CardHeader>
          <CardContent>
            {ledger.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No ledger transactions yet.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead><tr className="border-b border-slate-200 text-xs uppercase text-slate-500"><th className="pb-3">Type</th><th className="pb-3">Reference</th><th className="pb-3">Status</th><th className="pb-3">Date</th><th className="pb-3 text-right">Amount</th></tr></thead>
                  <tbody>
                    {ledger.map((row) => (
                      <tr key={row.id} className="border-b border-slate-50">
                        <td className="py-3 font-medium">{row.type.replaceAll("_", " ")}</td>
                        <td className="py-3 font-mono text-xs text-slate-500">{row.reference}</td>
                        <td className="py-3"><StatusBadge status={row.status} /></td>
                        <td className="py-3 text-slate-500">{formatDate(row.createdAt)}</td>
                        <td className="py-3 text-right font-semibold">{formatMoney(row.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Wallet balances</CardTitle></CardHeader>
          <CardContent className="max-h-[520px] space-y-2 overflow-y-auto">
            {walletRows.map((wallet) => (
              <div key={wallet.id} className="rounded-xl border border-slate-100 p-3 text-sm">
                <p className="font-medium text-slate-900">{wallet.user.name}</p>
                <p className="text-xs text-slate-500">{wallet.user.role}</p>
                <div className="mt-2 grid grid-cols-3 gap-1 text-xs">
                  <span>Avail<br /><strong>{formatMoney(wallet.availableBalance)}</strong></span>
                  <span>Pending<br /><strong>{formatMoney(wallet.pendingBalance)}</strong></span>
                  <span>Escrow<br /><strong>{formatMoney(wallet.escrowBalance)}</strong></span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export async function AdminDisputes() {
  const rows = await db.query.disputes.findMany({
    with: { deal: { with: { client: true, creator: true } }, raisedBy: true },
    orderBy: [desc(disputes.createdAt)],
  });
  return (
    <>
      <PageHeader title="Dispute management" description="Resolve conflicts with a documented decision. Refunds and releases update mock escrow atomically." />
      {rows.length === 0 ? (
        <EmptyState title="No disputes" description="When a client or creator opens a dispute, it will appear here for review." />
      ) : (
        <div className="space-y-4">
          {rows.map((row) => (
            <Card key={row.id}>
              <CardContent>
                <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">{row.deal.title}</p>
                      <StatusBadge status={row.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {row.deal.client.name} ↔ {row.deal.creator.name} · {formatMoney(row.deal.amount)} · Raised by {row.raisedBy.name}
                    </p>
                    <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{row.reason}</p>
                    {row.resolution ? <p className="mt-2 text-sm text-emerald-700"><span className="font-semibold">Resolution:</span> {row.resolution}</p> : null}
                    <p className="mt-2 text-xs text-slate-400">Opened {formatDate(row.createdAt)}</p>
                  </div>
                  {row.status === "OPEN" ? <div className="w-full max-w-sm"><DisputeResolveForm disputeId={row.id} /></div> : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export async function AdminWithdrawals() {
  const rows = await db.query.withdrawalRequests.findMany({
    with: { creator: true },
    orderBy: [desc(withdrawalRequests.createdAt)],
  });
  return (
    <>
      <PageHeader title="Withdrawal requests" description="Approve, reject or mark simulated payouts as processing, completed or failed." />
      {rows.length === 0 ? (
        <EmptyState title="No withdrawal requests" description="Creator withdrawal requests will appear here for admin review." />
      ) : (
        <div className="space-y-4">
          {rows.map((row) => (
            <Card key={row.id}>
              <CardContent>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">{row.creator.name}</p>
                      <StatusBadge status={row.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatMoney(row.amount)} via {row.method.replaceAll("_", " ")} · {(row.accountDetails as { accountName?: string; accountNumber?: string })?.accountName} {(row.accountDetails as { accountNumber?: string })?.accountNumber}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">Requested {formatDate(row.createdAt)}</p>
                  </div>
                  {!(["COMPLETED", "REJECTED", "FAILED"] as string[]).includes(row.status) ? <WithdrawalAdminActions withdrawalId={row.id} /> : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export async function AdminAiModeration() {
  const rows = await db.query.aiReviews.findMany({
    with: { user: true },
    orderBy: [desc(aiReviews.createdAt)],
    limit: 30,
  });
  return (
    <>
      <PageHeader title="AI content moderation" description="Review AI scores, confidence and safety flags. DEMO results are heuristic, not genuine AI." />
      {rows.length === 0 ? (
        <EmptyState title="No AI reviews" description="Content reviews will appear here once creators use the AI checker." icon={<Bot className="h-8 w-8" />} />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => {
            const flags = Array.isArray(row.safetyFlags) ? (row.safetyFlags as string[]) : [];
            return (
              <Card key={row.id} className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">{row.user.name}</p>
                      <Badge tone={row.mode === "LIVE" ? "green" : "amber"}>{row.mode === "LIVE" ? "Live AI" : "Demo heuristic"}</Badge>
                      {flags.length ? <Badge tone="rose"><ShieldAlert className="h-3 w-3" /> {flags.length} flag(s)</Badge> : <Badge tone="green">No flags</Badge>}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{row.caption || row.script || "No caption provided"}</p>
                    {flags.length ? <p className="mt-2 text-xs text-rose-600">{flags.join(" · ")}</p> : null}
                  </div>
                  <div className="flex shrink-0 gap-3 text-center">
                    {[["Overall", row.overallScore], ["Align", row.alignmentScore], ["CTA", row.ctaScore], ["Confidence", row.confidence]].map(([label, value]) => (
                      <div key={String(label)} className="rounded-lg bg-slate-50 px-3 py-2"><p className="text-lg font-semibold">{value}</p><p className="text-[10px] text-slate-500">{label}</p></div>
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-400">{formatDate(row.createdAt)}</p>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export async function AdminSettings() {
  const rows = await db.query.platformSettings.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <>
      <PageHeader title="Platform settings" description="Configure fees, discovery defaults and featured placement pricing." />
      <Card className="max-w-3xl">
        <CardHeader><CardTitle>Marketplace configuration</CardTitle></CardHeader>
        <CardContent>
          <SettingsForm
            fee={Number(map.get("transaction_fee_percent") ?? 5)}
            radius={Number(map.get("default_radius_km") ?? 5)}
            featuredPrice={Number(map.get("featured_creator_price") ?? 2500)}
          />
          <p className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            Settings persist in the platform_settings table. Existing deals keep the fee captured at creation time.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export async function AdminWithdrawalsCount() {
  const rows = await db.query.withdrawalRequests.findMany({ where: eq(withdrawalRequests.status, "PENDING") });
  return rows.length;
}

export { TransactionTable };
