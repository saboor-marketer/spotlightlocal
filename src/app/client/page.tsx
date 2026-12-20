import { OverviewSection } from "@/app/client/sections/overview";
import { getCurrentClientContext } from "@/app/client/context";

export default async function ClientOverviewPage() {
  const { user, clientProfile } = await getCurrentClientContext();
  return <OverviewSection user={user} clientProfile={clientProfile} query={{}} />;
}