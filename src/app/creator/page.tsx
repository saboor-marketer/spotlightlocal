import { getCurrentCreatorContext } from "@/app/creator/context";
import { CreatorOverview } from "@/app/creator/sections/overview";

export default async function CreatorOverviewPage() {
  const context = await getCurrentCreatorContext();
  return <CreatorOverview {...context} />;
}