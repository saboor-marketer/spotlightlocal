import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { Bot, CheckCircle2, Clock, DollarSign, UploadCloud, Wallet } from "lucide-react";
import { db } from "@/db";
import { aiReviews, dealDeliverables, deals, paymentTransactions, wallets, withdrawalRequests } from "@/db/schema";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/ui";
import { DealCard, TransactionTable } from "@/components/dashboard-shared";
import { DealTimeline, DisputeButton, MessagePanel, SubmitDeliverableForm } from "@/components/deal-components";
import { AiChecker, AiReviewHistory, AiReviewResult } from "@/components/ai-checker";
import { WithdrawalForm } from "@/components/wallet-forms";
import { formatDate, formatMoney } from "@/lib/utils";
import type { CreatorContext } from "@/app/creator/context";

export async function CreatorDeals({ user, id }: CreatorContext & { id?: string }) {
  if (id) {
    const deal = await db.query.deals.findFirst({
      where: and(eq(deals.id, id), eq(deals.creatorId, user.id)),
      with: {
        client: { with: { clientProfile: true } },
        campaign: true,
        deliverables: true,
        messages: { with: { sender: true } },
      },
    });
    if (!deal) notFound();
    const sortedMessages = [...deal.messages].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const latestDeliverable = deal.deliverables[deal.deliverables.length - 1];
    const review = latestDeliverable?.aiReviewId
      ? await db.query.aiReviews.findFirst({ where: eq(aiReviews.id, latestDeliverable.aiReviewId) })
      : null;
    return (
      <>
        <PageHeader
          title={deal.title}
          description={`${deal.client.clientProfile?.businessName ?? deal.client.name} · ${formatMoney(deal.amount)}`}
          action={<><StatusBadge status={deal.status} /><Link href="/creator/deals"><Button variant="outline">All deals</Button></Link></>}
        />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Card><CardContent><DealTimeline status={deal.status} /></CardContent></Card>
            {review ? <AiReviewResult review={review} /> : null}
            <Card>
              <CardHeader><CardTitle>Content submission</CardTitle></CardHeader>
              <CardContent>
                {["FUNDED_ESCROW", "REVISION_REQUESTED"].includes(deal.status) ? (
                  <SubmitDeliverableForm dealId={deal.id} revisionNote={deal.revisionNote} />
                ) : latestDeliverable ? (
                  <div className="space-y-3">
                    <StatusBadge status={latestDeliverable.status} />
                    {latestDeliverable.caption ? <div className="rounded-xl bg-slate-50 p-3 text-sm"><span className="font-semibold">Caption:</span> {latestDeliverable.caption}</div> : null}
                    {latestDeliverable.script ? <div className="rounded-xl bg-slate-50 p-3 text-sm"><span className="font-semibold">Script:</span> {latestDeliverable.script}</div> : null}
                    {latestDeliverable.hashtags ? <p className="text-sm text-blue-700">{latestDeliverable.hashtags}</p> : null}
                  </div>
                ) : (
                  <EmptyState title="Waiting for escrow funding" description="You can submit content once the business funds mock escrow." />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Messages</CardTitle></CardHeader>
              <CardContent><MessagePanel dealId={deal.id} currentUserId={user.id} messages={sortedMessages.map((message) => ({ id: message.id, body: message.body, senderId: message.senderId, senderName: message.sender.name, createdAt: message.createdAt }))} /></CardContent>
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Deal summary</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Business</span><span className="font-medium">{deal.client.clientProfile?.businessName ?? deal.client.name}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Agreed amount</span><span className="font-medium">{formatMoney(deal.amount)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Platform fee</span><span className="font-medium">{formatMoney(deal.platformFee)}</span></div>
                <div className="flex justify-between border-t border-slate-100 pt-3"><span className="text-slate-500">You receive</span><span className="font-semibold text-emerald-700">{formatMoney(deal.amount - deal.platformFee)}</span></div>
                <Link href={`/creator/ai-checker?deal=${deal.id}`}><Button variant="secondary" className="w-full"><Bot className="h-4 w-4" /> Review with AI</Button></Link>
                <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Payment is simulated. Released funds appear in your mock wallet.</p>
                {!["RELEASED", "REFUNDED", "DRAFT"].includes(deal.status) ? <DisputeButton dealId={deal.id} /> : null}
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  const rows = await db.query.deals.findMany({
    where: eq(deals.creatorId, user.id),
    with: { client: { with: { clientProfile: true } } },
    orderBy: [desc(deals.createdAt)],
  });
  return (
    <>
      <PageHeader title="My deals" description="Track submissions, revisions and payouts for every collaboration." />
      {rows.length === 0 ? (
        <EmptyState title="No deals yet" description="Apply to campaigns or accept an invitation to start your first deal." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((deal) => (
            <DealCard key={deal.id} deal={deal} href={`/creator/deals/${deal.id}`} otherParty={deal.client.clientProfile?.businessName ?? deal.client.name} />
          ))}
        </div>
      )}
    </>
  );
}

export async function CreatorSubmissions({ user }: CreatorContext) {
  const rows = await db.query.deals.findMany({
    where: eq(deals.creatorId, user.id),
    with: { client: { with: { clientProfile: true } }, deliverables: true },
    orderBy: [desc(deals.updatedAt)],
  });
  const actionable = rows.filter((row) => ["FUNDED_ESCROW", "REVISION_REQUESTED", "IN_REVIEW"].includes(row.status));
  return (
    <>
      <PageHeader title="Content submission" description="Submit deliverables for funded deals and track client review." />
      {actionable.length === 0 ? (
        <EmptyState title="No submissions due" description="Funded deals will appear here when content is ready to submit." icon={<UploadCloud className="h-8 w-8" />} />
      ) : (
        <div className="space-y-5">
          {actionable.map((deal) => (
            <Card key={deal.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{deal.title}</CardTitle>
                    <p className="mt-1 text-sm text-slate-500">{deal.client.clientProfile?.businessName ?? deal.client.name} · {formatMoney(deal.amount)}</p>
                  </div>
                  <StatusBadge status={deal.status} />
                </div>
              </CardHeader>
              <CardContent>
                {deal.status === "IN_REVIEW" ? (
                  <p className="flex items-center gap-2 text-sm text-amber-700"><Clock className="h-4 w-4" /> Submitted — waiting for client review.</p>
                ) : (
                  <SubmitDeliverableForm dealId={deal.id} revisionNote={deal.revisionNote} />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export async function AiCheckerSection({ user }: CreatorContext) {
  const reviews = await db.query.aiReviews.findMany({
    where: eq(aiReviews.userId, user.id),
    orderBy: [desc(aiReviews.createdAt)],
    limit: 4,
  });
  return (
    <>
      <PageHeader title="AI content checker" description="Review campaign alignment, captions, CTAs, hashtags, tone and safety before submitting." />
      <Card>
        <CardContent>
          <AiChecker liveEnabled={Boolean(process.env.OPENAI_API_KEY)} />
        </CardContent>
      </Card>
      {reviews.length ? <div className="mt-8"><AiReviewHistory reviews={reviews} /></div> : null}
    </>
  );
}

export async function CreatorWallet({ user }: CreatorContext) {
  const [wallet, transactions, withdrawals] = await Promise.all([
    db.query.wallets.findFirst({ where: eq(wallets.userId, user.id) }),
    db.query.paymentTransactions.findMany({
      where: eq(paymentTransactions.userId, user.id),
      orderBy: [desc(paymentTransactions.createdAt)],
      limit: 20,
    }),
    db.query.withdrawalRequests.findMany({
      where: eq(withdrawalRequests.creatorId, user.id),
      orderBy: [desc(withdrawalRequests.createdAt)],
    }),
  ]);
  return (
    <>
      <PageHeader title="Wallet & withdrawals" description="Simulated creator wallet. Request Easypaisa, JazzCash or bank payouts for admin review." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total earnings" value={formatMoney(wallet?.totalEarnings ?? 0)} icon={<DollarSign className="h-5 w-5" />} tone="blue" />
        <StatCard label="Available balance" value={formatMoney(wallet?.availableBalance ?? 0)} icon={<Wallet className="h-5 w-5" />} tone="green" />
        <StatCard label="Pending balance" value={formatMoney(wallet?.pendingBalance ?? 0)} icon={<Clock className="h-5 w-5" />} tone="amber" />
        <StatCard label="Withdrawn" value={formatMoney(wallet?.totalWithdrawn ?? 0)} icon={<CheckCircle2 className="h-5 w-5" />} tone="purple" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Transaction history</CardTitle></CardHeader>
            <CardContent><TransactionTable rows={transactions} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Withdrawal history</CardTitle></CardHeader>
            <CardContent>
              {withdrawals.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">No withdrawal requests yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead><tr className="border-b border-slate-200 text-xs uppercase text-slate-500"><th className="pb-3">Method</th><th className="pb-3">Account</th><th className="pb-3">Status</th><th className="pb-3">Date</th><th className="pb-3 text-right">Amount</th></tr></thead>
                    <tbody>
                      {withdrawals.map((row) => (
                        <tr key={row.id} className="border-b border-slate-50">
                          <td className="py-3 font-medium">{row.method.replaceAll("_", " ")}</td>
                          <td className="py-3 text-slate-500">{(row.accountDetails as { accountNumber?: string })?.accountNumber ?? "—"}</td>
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
        </div>
        <Card>
          <CardHeader><CardTitle>Request withdrawal</CardTitle></CardHeader>
          <CardContent><WithdrawalForm available={wallet?.availableBalance ?? 0} /></CardContent>
        </Card>
      </div>
    </>
  );
}

export function DeliverableHint() {
  return <p className="text-xs text-slate-500"><CheckCircle2 className="inline h-3 w-3" /> AI checks are optional.</p>;
}

export const creatorDealStatuses = ["DRAFT", "FUNDED_ESCROW", "IN_REVIEW", "REVISION_REQUESTED", "RELEASED"];

export type CreatorDealRow = typeof deals.$inferSelect;

export function unusedDeliverable(deliverable: typeof dealDeliverables.$inferSelect) {
  return deliverable.id;
}
