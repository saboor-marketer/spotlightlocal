import { notFound } from "next/navigation";
import { getCurrentClientContext } from "@/app/client/context";
import { DiscoverySection } from "@/app/client/sections/discovery";
import { DealsSection } from "@/app/client/sections/deals";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ section: string; id: string }>;
}) {
  const [{ section, id }, { user, clientProfile }] = await Promise.all([
    params,
    getCurrentClientContext(),
  ]);
  const props = { user, clientProfile, query: {}, id };
  if (section === "creators") return <DiscoverySection {...props} />;
  if (section === "deals") return <DealsSection {...props} />;
  if (section === "campaigns" && id === "new") {
    const { CampaignsSection } = await import("@/app/client/sections/campaigns");
    return <CampaignsSection {...props} />;
  }
  notFound();
}