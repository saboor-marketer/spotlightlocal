import Link from "next/link";
import { ArrowRight, AtSign, MapPin, Music2, Play, Star } from "lucide-react";
import { Avatar, Badge, Card, StatusBadge } from "@/components/ui";
import { formatDate, formatMoney, formatNumber, parseNiches } from "@/lib/utils";

export function CampaignCard({
  campaign,
  href,
  applicationCount,
  footer,
}: {
  campaign: {
    id: string;
    title: string;
    description: string;
    platform: string;
    niche: string;
    budget: number;
    paymentModel: string;
    status: string;
    deadline: Date | null;
    radiusKm: number;
  };
  href: string;
  applicationCount?: number;
  footer?: React.ReactNode;
}) {
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link href={href} className="font-semibold text-slate-900 hover:text-blue-700">
            {campaign.title}
          </Link>
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">{campaign.description}</p>
        </div>
        <StatusBadge status={campaign.status} />
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Badge tone="blue">{campaign.platform}</Badge>
        {campaign.niche ? <Badge tone="sky">{campaign.niche}</Badge> : null}
        <Badge tone="slate">{campaign.paymentModel.replace("_", " ")}</Badge>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-slate-500">
        <div><span className="block font-semibold text-slate-900">{formatMoney(campaign.budget)}</span>Budget</div>
        <div><span className="block font-semibold text-slate-900">{campaign.radiusKm} km</span>Radius</div>
        <div><span className="block font-semibold text-slate-900">{formatDate(campaign.deadline)}</span>Deadline</div>
      </div>
      {footer ? <div className="mt-4 border-t border-slate-100 pt-4">{footer}</div> : null}
      {applicationCount != null ? (
        <p className="mt-3 text-xs text-slate-500">{applicationCount} application{applicationCount === 1 ? "" : "s"}</p>
      ) : null}
    </Card>
  );
}

export function DealCard({
  deal,
  href,
  otherParty,
}: {
  deal: {
    id: string;
    title: string;
    amount: number;
    status: string;
    createdAt: Date;
    platformFee: number;
  };
  href: string;
  otherParty: string;
}) {
  return (
    <Link href={href}>
      <Card className="p-5 transition hover:border-blue-300 hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900">{deal.title}</p>
            <p className="mt-1 text-sm text-slate-500">with {otherParty}</p>
          </div>
          <StatusBadge status={deal.status} />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-slate-900">{formatMoney(deal.amount)}</p>
            <p className="text-xs text-slate-500">Created {formatDate(deal.createdAt)}</p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400" />
        </div>
      </Card>
    </Link>
  );
}

export function CreatorCard({
  creator,
  distanceKm,
  matchScore,
  reasons,
  rank,
  actions,
}: {
  creator: {
    userId: string;
    displayName: string;
    profilePicture: string | null;
    location: string;
    niches: string;
    followerCount: number;
    engagementRate: number;
    rating: number;
    ratingCount: number;
    priceMin: number;
    priceMax: number;
    availability: string;
    verified: boolean;
    socialVerified: boolean;
    instagram: string | null;
    tiktok: string | null;
    youtube: string | null;
  };
  distanceKm: number;
  matchScore: number;
  reasons: string[];
  rank?: number;
  actions?: React.ReactNode;
}) {
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start gap-3">
        <Avatar name={creator.displayName} src={creator.profilePicture} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link href={`/client/creators/${creator.userId}`} className="truncate font-semibold text-slate-900 hover:text-blue-700">
              {creator.displayName}
            </Link>
            {creator.verified ? <BadgeCheckIcon /> : null}
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3 w-3" /> {creator.location || "Location not set"} · {distanceKm} km
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <StatusBadge status={creator.availability} />
            {!creator.socialVerified ? <Badge tone="slate">Self-reported metrics</Badge> : null}
          </div>
        </div>
        <div className="text-right">
          <div className="inline-flex flex-col items-center rounded-xl bg-blue-50 px-2.5 py-1.5">
            {rank ? <span className="text-[10px] font-medium text-blue-500">#{rank}</span> : null}
            <span className="text-lg font-bold text-blue-700">{matchScore}%</span>
            <span className="text-[10px] text-blue-500">match</span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {parseNiches(creator.niches).map((niche) => (
          <Badge key={niche} tone="sky">{niche}</Badge>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-center text-xs">
        <div><span className="block font-semibold text-slate-900">{formatNumber(creator.followerCount)}</span><span className="text-slate-500">Followers</span></div>
        <div><span className="block font-semibold text-slate-900">{creator.engagementRate}%</span><span className="text-slate-500">Engagement</span></div>
        <div><span className="flex items-center justify-center gap-1 font-semibold text-slate-900"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{creator.rating.toFixed(1)}</span><span className="text-slate-500">{creator.ratingCount} reviews</span></div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">{formatMoney(creator.priceMin)}+</p>
          <p className="text-xs text-slate-500">Starting price</p>
        </div>
        <div className="flex gap-2 text-slate-400">
          {creator.instagram ? <AtSign className="h-4 w-4" /> : null}
          {creator.tiktok ? <Music2 className="h-4 w-4" /> : null}
          {creator.youtube ? <Play className="h-4 w-4" /> : null}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {reasons.slice(0, 4).map((reason) => (
          <span key={reason} className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700">{reason}</span>
        ))}
      </div>
      {actions ? <div className="mt-4 border-t border-slate-100 pt-4">{actions}</div> : null}
    </Card>
  );
}

function BadgeCheckIcon() {
  return (
    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white" title="Verified creator">
      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none"><path d="m2.5 6 2.2 2.2L9.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
}

export function TransactionTable({
  rows,
}: {
  rows: Array<{
    id: string;
    type: string;
    amount: number;
    status: string;
    method?: string;
    reference: string;
    createdAt: Date;
  }>;
}) {
  if (rows.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">No transactions yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
            <th className="pb-3 font-medium">Type</th>
            <th className="pb-3 font-medium">Reference</th>
            <th className="pb-3 font-medium">Method</th>
            <th className="pb-3 font-medium">Status</th>
            <th className="pb-3 font-medium">Date</th>
            <th className="pb-3 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-slate-50 last:border-0">
              <td className="py-3 font-medium text-slate-900">{row.type.replaceAll("_", " ")}</td>
              <td className="py-3 font-mono text-xs text-slate-500">{row.reference}</td>
              <td className="py-3 text-slate-500">{(row.method ?? "MOCK_ESCROW").replaceAll("_", " ")}</td>
              <td className="py-3"><StatusBadge status={row.status} /></td>
              <td className="py-3 text-slate-500">{formatDate(row.createdAt)}</td>
              <td className="py-3 text-right font-semibold text-slate-900">{formatMoney(row.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}