import { notFound } from "next/navigation";
import { getCurrentClientContext } from "@/app/client/context";
import { ProfileSection, SubscriptionSection } from "@/app/client/sections/account";
import { DiscoverySection } from "@/app/client/sections/discovery";
import { ApplicationsSection, CampaignsSection } from "@/app/client/sections/campaigns";
import { DealsSection, EscrowSection, MessagesSection } from "@/app/client/sections/deals";

export default async function ClientSectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ section }, query, { user, clientProfile }] = await Promise.all([
    params,
    searchParams,
    getCurrentClientContext(),
  ]);
  const props = { user, clientProfile, query };
  switch (section) {
    case "profile":
      return <ProfileSection {...props} />;
    case "subscription":
      return <SubscriptionSection {...props} />;
    case "discover":
      return <DiscoverySection {...props} />;
    case "campaigns":
      return <CampaignsSection {...props} />;
    case "applications":
      return <ApplicationsSection {...props} />;
    case "deals":
      return <DealsSection {...props} />;
    case "messages":
      return <MessagesSection {...props} />;
    case "escrow":
    case "payments":
      return <EscrowSection {...props} />;
    default:
      notFound();
  }
}