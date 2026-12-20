import { notFound } from "next/navigation";
import { getCurrentCreatorContext } from "@/app/creator/context";
import { CreatorDeals } from "@/app/creator/sections/deals-wallet";

export default async function CreatorDetailPage({
  params,
}: {
  params: Promise<{ section: string; id: string }>;
}) {
  const [{ section, id }, context] = await Promise.all([params, getCurrentCreatorContext()]);
  if (section === "deals") return <CreatorDeals {...context} id={id} />;
  notFound();
}