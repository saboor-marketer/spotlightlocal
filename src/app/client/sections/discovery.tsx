import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { BadgeCheck, Compass, Plus } from "lucide-react";
import { db } from "@/db";
import { campaigns, creatorProfiles, creatorReviews } from "@/db/schema";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { DiscoveryFilters } from "@/components/discovery";
import { CreatorCard } from "@/components/dashboard-shared";
import { InviteButton, CreateDealForm } from "@/components/campaign-forms";
import { MapView } from "@/components/map-loader";
import { formatMoney, haversineKm, parseNiches, rankCreator } from "@/lib/utils";
import { param, type ClientSectionProps } from "@/app/client/types";

export async function DiscoverySection({ user, clientProfile, query, id }: ClientSectionProps) {
  const origin = {
    lat: clientProfile?.lat ?? 31.5204,
    lng: clientProfile?.lng ?? 74.3587,
  };
  const myCampaigns = await db.query.campaigns.findMany({
    where: and(eq(campaigns.clientId, user.id), eq(campaigns.status, "OPEN")),
    columns: { id: true, title: true },
  });

  if (id) {
    const creator = await db.query.creatorProfiles.findFirst({
      where: eq(creatorProfiles.userId, id),
      with: { user: true, socialAccounts: true },
    });
    if (!creator) notFound();
    const reviews = await db.query.creatorReviews.findMany({
      where: eq(creatorReviews.creatorId, id),
      with: { client: true },
      orderBy: [desc(creatorReviews.createdAt)],
      limit: 6,
    });
    const distance =
      creator.lat && creator.lng
        ? haversineKm(origin.lat, origin.lng, creator.lat, creator.lng)
        : 0;
    const ranking = rankCreator(creator, {
      originLat: origin.lat,
      originLng: origin.lng,
      radiusKm: clientProfile?.discoveryRadiusKm ?? 5,
    });

    return (
      <>
        <PageHeader
          title={creator.displayName}
          description={`${creator.location} · ${distance.toFixed(1)} km from your business`}
          action={<Link href="/client/discover"><Button variant="outline">Back to discovery</Button></Link>}
        />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Card>
              <CardContent>
                <div className="flex flex-col gap-5 sm:flex-row">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 text-3xl font-semibold text-white">
                    {creator.displayName.split(" ").map((part) => part[0]).join("")}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-semibold text-slate-900">{creator.displayName}</h2>
                      {creator.verified ? (
                        <Badge tone="blue"><BadgeCheck className="h-3 w-3" /> Verified</Badge>
                      ) : (
                        <Badge tone="slate">Verification pending</Badge>
                      )}
                      <StatusBadge status={creator.availability} />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {creator.bio || "This creator has not added a bio yet."}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {parseNiches(creator.niches).map((niche) => <Badge key={niche} tone="sky">{niche}</Badge>)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-blue-50 px-5 py-3 text-center">
                    <p className="text-3xl font-bold text-blue-700">{ranking.score}%</p>
                    <p className="text-xs text-blue-600">match score</p>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    [creator.followerCount.toLocaleString(), "Followers"],
                    [`${creator.engagementRate}%`, "Engagement"],
                    [`${creator.rating.toFixed(1)} ★`, `${creator.ratingCount} reviews`],
                    [String(creator.completedDeals), "Deals completed"],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-xl bg-slate-50 p-3 text-center">
                      <p className="font-semibold text-slate-900">{value}</p>
                      <p className="text-xs text-slate-500">{label}</p>
                    </div>
                  ))}
                </div>
                {!creator.socialVerified ? (
                  <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    Social metrics are self-reported and have not been verified through a platform API.
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  {ranking.reasons.map((reason) => (
                    <span key={reason} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">{reason}</span>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Social accounts</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {creator.socialAccounts.length === 0 ? (
                  <p className="text-sm text-slate-500">No social accounts added yet.</p>
                ) : creator.socialAccounts.map((account) => (
                  <div key={account.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{account.platform} · {account.handle}</p>
                      <p className="text-xs text-slate-500">{account.followers.toLocaleString()} followers · {account.engagementRate}% engagement</p>
                    </div>
                    {account.verified ? <Badge tone="green">Verified</Badge> : <Badge tone="slate">Self-reported</Badge>}
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Reviews from local businesses</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {reviews.length === 0 ? <p className="text-sm text-slate-500">No reviews yet.</p> : reviews.map((review) => (
                  <div key={review.id} className="border-b border-slate-100 pb-4 last:border-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900">{review.client.name}</p>
                      <span className="text-sm text-amber-500">{"★".repeat(review.rating)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{review.comment}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Start a collaboration</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <p className="text-xs text-slate-500">Starting price</p>
                    <p className="text-lg font-semibold text-slate-900">{formatMoney(creator.priceMin)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Typical range</p>
                    <p className="text-sm font-semibold text-slate-900">{formatMoney(creator.priceMin)} – {formatMoney(creator.priceMax)}</p>
                  </div>
                </div>
                <InviteButton creatorId={creator.userId} campaigns={myCampaigns} />
                <div className="border-t border-slate-100 pt-4">
                  <p className="mb-3 text-sm font-semibold text-slate-900">Create a direct deal</p>
                  <CreateDealForm creatorId={creator.userId} defaultTitle={`Collaboration with ${creator.displayName}`} defaultAmount={creator.priceMin || 5000} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  const radius = Math.min(10, Math.max(2, Number(param(query.radius) ?? clientProfile?.discoveryRadiusKm ?? 5)));
  const q = (param(query.q) ?? "").toLowerCase();
  const niche = param(query.niche) ?? "";
  const platform = param(query.platform) ?? "";
  const availability = param(query.availability) ?? "";
  const minFollowers = Number(param(query.followers) ?? 0);
  const minRating = Number(param(query.rating) ?? 0);
  const budget = Number(param(query.budget) ?? 0);

  const profiles = await db.query.creatorProfiles.findMany();
  const ranked = profiles
    .map((profile) => ({
      profile,
      ...rankCreator(profile, { originLat: origin.lat, originLng: origin.lng, radiusKm: radius, niche, budget }),
    }))
    .filter(({ profile, distanceKm }) => {
      if (distanceKm > radius) return false;
      if (q && !`${profile.displayName} ${profile.location} ${profile.niches}`.toLowerCase().includes(q)) return false;
      if (niche && !profile.niches.toLowerCase().includes(niche.toLowerCase())) return false;
      if (platform === "Instagram" && !profile.instagram) return false;
      if (platform === "TikTok" && !profile.tiktok) return false;
      if (platform === "YouTube" && !profile.youtube) return false;
      if (availability && profile.availability !== availability) return false;
      if (minFollowers && profile.followerCount < minFollowers) return false;
      if (minRating && profile.rating < minRating) return false;
      if (budget && profile.priceMin > budget) return false;
      return true;
    })
    .sort((a, b) => b.score - a.score);

  return (
    <>
      <PageHeader
        title="Discover creators"
        description={`Smart ranking around ${clientProfile?.businessName || "your business"}. Default radius 5 km, adjustable from 2–10 km.`}
        action={<Link href="/client/campaigns/new"><Button><Plus className="h-4 w-4" /> New campaign</Button></Link>}
      />
      <Card className="mb-6">
        <CardContent>
          <DiscoveryFilters defaults={{ q: param(query.q), radius: String(radius), niche, platform, availability, followers: param(query.followers), rating: param(query.rating), budget: param(query.budget), payment: param(query.payment) }} />
        </CardContent>
      </Card>
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-slate-500">{ranked.length} creator{ranked.length === 1 ? "" : "s"} within {radius} km</p>
            <Badge tone="blue">Ranked by match score</Badge>
          </div>
          {ranked.length === 0 ? (
            <EmptyState title="No creators match these filters" description="Try increasing the radius, clearing the niche filter, or raising your budget." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {ranked.map(({ profile, distanceKm, score, reasons }, index) => (
                <CreatorCard
                  key={profile.id}
                  creator={profile}
                  distanceKm={distanceKm}
                  matchScore={score}
                  reasons={reasons}
                  rank={index + 1}
                  actions={<InviteButton creatorId={profile.userId} campaigns={myCampaigns} />}
                />
              ))}
            </div>
          )}
        </div>
        <div className="xl:sticky xl:top-24 xl:self-start">
          <MapView
            center={origin}
            radiusKm={radius}
            points={[
              { id: "business", lat: origin.lat, lng: origin.lng, name: clientProfile?.businessName || "Your business", isBusiness: true },
              ...ranked.map(({ profile, distanceKm }) => ({
                id: profile.id,
                lat: profile.lat!,
                lng: profile.lng!,
                name: profile.displayName,
                subtitle: `${distanceKm} km · ${profile.niches}`,
                href: `/client/creators/${profile.userId}`,
              })),
            ]}
            height="520px"
          />
          <p className="mt-2 text-center text-xs text-slate-500">Map data © OpenStreetMap contributors</p>
        </div>
      </div>
    </>
  );
}