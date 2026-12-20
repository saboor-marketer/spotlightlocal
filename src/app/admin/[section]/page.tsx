import { notFound } from "next/navigation";
import {
  AdminAiModeration,
  AdminCampaigns,
  AdminDeals,
  AdminDisputes,
  AdminEscrow,
  AdminSettings,
  AdminUsers,
  AdminVerification,
  AdminWithdrawals,
} from "@/app/admin/sections";

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  switch (section) {
    case "users": return <AdminUsers />;
    case "verification": return <AdminVerification />;
    case "campaigns": return <AdminCampaigns />;
    case "deals": return <AdminDeals />;
    case "escrow": return <AdminEscrow />;
    case "disputes": return <AdminDisputes />;
    case "withdrawals": return <AdminWithdrawals />;
    case "ai-moderation": return <AdminAiModeration />;
    case "settings": return <AdminSettings />;
    default: notFound();
  }
}