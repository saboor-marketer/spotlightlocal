import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { CreditCard, Plus, ShieldCheck, Wallet } from "lucide-react";
import { db } from "@/db";
import { aiReviews, deals, paymentTransactions, wallets } from "@/db/schema";
import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/ui";
import { DealCard, TransactionTable } from "@/components/dashboard-shared";
import { DealTimeline, DisputeButton, FundEscrowButton, MessagePanel, ReviewActions } from "@/components/deal-components";
import { AiReviewResult } from "@/components/ai-checker";
import { DemoTopUpButton } from "@/components/wallet-forms";
import { formatDate, formatMoney } from "@/lib/utils";
import type { ClientSectionProps } from "@/app/client/types";

export async function DealsSection({ user, id }: ClientSectionProps) {
  if (id) {
    const deal = await db.query.deals.findFirst({
      where: and(eq(deals.id, id), eq(deals.clientId, user.id)),
      with: {
        creator: { with: { creatorProfile: true } },
        campaign: true,
        deliverables: true,
        messages: { with: { sender: true } },
      },
    });
    if (!deal) notFound();
    const latestDeliverable = deal.deliverables[deal.deliverables.length - 1];
    const review = latestDeliverable?.aiReviewId
      ? await db.query.aiReviews.findFirst({ where: eq(aiReviews.id, latestDeliverable.aiReviewId) })
      : null;
    const sortedMessages = [...deal.messages].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    return (
      <>
        <PageHeader
          title={deal.title}
          description={`Deal with ${deal.creator.name} · ${formatMoney(deal.amount)} · ${deal.campaign?.title ?? "Direct collaboration"}`}
          action={<><StatusBadge status={deal.status} /><Link href="/client/deals"><Button variant="outline">All deals</Button></Link></>}
        />
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <Card><CardContent><DealTimeline status={deal.status} /></CardContent></Card>
            <Card>
              <CardHeader><CardTitle>Submitted content</CardTitle></CardHeader>
              <CardContent>
                {!latestDeliverable ? (
                  <EmptyState title="Waiting for creator submission" description="Once escrow is funded, the creator can submit captions, scripts, links and media for review." />
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={latestDeliverable.status} />
                      <span className="text-xs text-slate-500">Submitted {formatDate(latestDeliverable.createdAt)}</span>
                    </div>
                    {latestDeliverable.url ? <a href={latestDeliverable.url} target="_blank" className="block truncate text-sm font-medium text-blue-700 hover:underline">{latestDeliverable.url}</a> : null}
                    {latestDeliverable.caption ? <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><span className="font-semibold">Caption:</span> {latestDeliverable.caption}</div> : null}
                    {latestDeliverable.script ? <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><span className="font-semibold">Script:</span> {latestDeliverable.script}</div> : null}
                    {latestDeliverable.hashtags ? <p className="text-sm text-blue-700">{latestDeliverable.hashtags}</p> : null}
                  </div>
                )}
                {review ? <div className="mt-5"><AiReviewResult review={review} /></div> : null}
              </CardContent>
            </Card>
            {deal.status === "IN_REVIEW" ? (
              <Card><CardHeader><CardTitle>Review submission</CardTitle></CardHeader><CardContent><ReviewActions dealId={deal.id} /></CardContent></Card>
            ) : null}
            <Card>
              <CardHeader><CardTitle>Messages</CardTitle></CardHeader>
              <CardContent>
                <MessagePanel dealId={deal.id} currentUserId={user.id} messages={sortedMessages.map((message) => ({ id: message.id, body: message.body, senderId: message.senderId, senderName: message.sender.name, createdAt: message.createdAt }))} />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Deal summary</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Creator</span><span className="font-medium">{deal.creator.name}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Deal amount</span><span className="font-medium">{formatMoney(deal.amount)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Platform fee</span><span className="font-medium">{formatMoney(deal.platformFee)}</span></div>
                <div className="flex justify-between border-t border-slate-100 pt-3"><span className="text-slate-500">Creator receives</span><span className="font-semibold text-emerald-700">{formatMoney(deal.amount - deal.platformFee)}</span></div>
                {deal.status === "DRAFT" ? <div className="border-t border-slate-100 pt-3"><FundEscrowButton dealId={deal.id} /></div> : null}
                <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Mock escrow only. No real money is charged or transferred.</p>
                {!["RELEASED", "REFUNDED", "DRAFT"].includes(deal.status) ? <DisputeButton dealId={deal.id} /> : null}
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  const rows = await db.query.deals.findMany({
    where: eq(deals.clientId, user.id),
    with: { creator: true },
    orderBy: [desc(deals.createdAt)],
  });
  return (
    <>
      <PageHeader title="Deals" description="Track every collaboration from agreement to payout." action={<Link href="/client/discover"><Button><Plus className="h-4 w-4" /> New collaboration</Button></Link>} />
      {rows.length === 0 ? (
        <EmptyState title="No deals yet" description="Accept an application or create a direct deal with a discovered creator." action={<Link href="/client/applications"><Button>Review applications</Button></Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((deal) => <DealCard key={deal.id} deal={deal} href={`/client/deals/${deal.id}`} otherParty={deal.creator.name} />)}
        </div>
      )}
    </>
  );
}

export async function MessagesSection({ user }: ClientSectionProps) {
  const rows = await db.query.deals.findMany({
    where: eq(deals.clientId, user.id),
    with: { creator: true, messages: true },
    orderBy: [desc(deals.updatedAt)],
  });
  return (
    <>
      <PageHeader title="Messages" description="Conversations stay attached to their deal for full context." />
      {rows.length === 0 ? <EmptyState title="No conversations yet" description="Messages become available when you start a deal." /> : (
        <div className="grid gap-3">
          {rows.map((deal) => (
            <Link key={deal.id} href={`/client/deals/${deal.id}`}>
              <Card className="p-4 transition hover:border-blue-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{deal.creator.name}</p>
                    <p className="text-sm text-slate-500">{deal.title} · {deal.messages.length} messages</p>
                  </div>
                  <StatusBadge status={deal.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export async function EscrowSection({ user }: ClientSectionProps) {
  const wallet = await db.query.wallets.findFirst({ where: eq(wallets.userId, user.id) });
  const transactions = await db.query.paymentTransactions.findMany({
    where: eq(paymentTransactions.userId, user.id),
    orderBy: [desc(paymentTransactions.createdAt)],
    limit: 20,
  });
  return (
    <>
      <PageHeader
        title="Escrow & payments"
        description="Simulated balances and transactions for the MVP. No real money is moved."
        action={<DemoTopUpButton />}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Available mock balance" value={formatMoney(wallet?.availableBalance ?? 0)} icon={<Wallet className="h-5 w-5" />} tone="green" />
        <StatCard label="Held in escrow" value={formatMoney(wallet?.escrowBalance ?? 0)} icon={<ShieldCheck className="h-5 w-5" />} tone="blue" />
        <StatCard label="Total funded" value={formatMoney(transactions.filter((row) => row.type === "ESCROW_FUND").reduce((sum, row) => sum + row.amount, 0))} icon={<CreditCard className="h-5 w-5" />} tone="purple" />
      </div>
      <Card className="mt-6">
        <CardHeader><CardTitle>Transaction history</CardTitle></CardHeader>
        <CardContent><TransactionTable rows={transactions} /></CardContent>
      </Card>
    </>
  );
}