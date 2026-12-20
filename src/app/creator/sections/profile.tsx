import { Card, CardContent, PageHeader } from "@/components/ui";
import { CreatorProfileForm } from "@/components/profile-forms";
import type { CreatorContext } from "@/app/creator/context";

export function CreatorProfileSection({ user, creatorProfile }: CreatorContext) {
  return (
    <>
      <PageHeader title="Creator profile" description="Keep your location, niches and metrics accurate. Metrics are marked unverified until reviewed." />
      <Card className="max-w-5xl">
        <CardContent>
          <CreatorProfileForm
            defaults={{
              name: user.name,
              displayName: creatorProfile?.displayName ?? user.name,
              bio: creatorProfile?.bio ?? "",
              profilePicture: creatorProfile?.profilePicture ?? null,
              instagram: creatorProfile?.instagram ?? null,
              tiktok: creatorProfile?.tiktok ?? null,
              youtube: creatorProfile?.youtube ?? null,
              followerCount: creatorProfile?.followerCount ?? 0,
              engagementRate: creatorProfile?.engagementRate ?? 0,
              niches: creatorProfile?.niches ?? "",
              location: creatorProfile?.location ?? "",
              lat: creatorProfile?.lat ?? null,
              lng: creatorProfile?.lng ?? null,
              availability: creatorProfile?.availability ?? "AVAILABLE",
              priceMin: creatorProfile?.priceMin ?? 0,
              priceMax: creatorProfile?.priceMax ?? 0,
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}