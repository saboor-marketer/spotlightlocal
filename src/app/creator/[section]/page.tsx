import { notFound } from "next/navigation";
import { getCurrentCreatorContext } from "@/app/creator/context";
import { CreatorProfileSection } from "@/app/creator/sections/profile";
import {
  CreatorApplications,
  CreatorCampaigns,
  CreatorInvitations,
  CreatorReviews,
} from "@/app/creator/sections/campaigns";
import {
  AiCheckerSection,
  CreatorDeals,
  CreatorSubmissions,
  CreatorWallet,
} from "@/app/creator/sections/deals-wallet";

export default async function CreatorSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const [{ section }, context] = await Promise.all([params, getCurrentCreatorContext()]);
  switch (section) {
    case "profile":
    case "social":
      return <CreatorProfileSection {...context} />;
    case "campaigns":
      return <CreatorCampaigns {...context} />;
    case "applications":
      return <CreatorApplications {...context} />;
    case "invitations":
      return <CreatorInvitations {...context} />;
    case "deals":
      return <CreatorDeals {...context} />;
    case "submissions":
      return <CreatorSubmissions {...context} />;
    case "ai-checker":
      return <AiCheckerSection {...context} />;
    case "wallet":
    case "withdrawals":
      return <CreatorWallet {...context} />;
    case "reviews":
      return <CreatorReviews {...context} />;
    default:
      notFound();
  }
}