import { desc, eq } from "drizzle-orm";
import {
  BadgeCheck,
  Bot,
  Briefcase,
  LayoutDashboard,
  Megaphone,
  Scale,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { DashboardFrame, type NavItem } from "@/components/shell";

const navItems: NavItem[] = [
  { href: "/admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/admin/users", label: "User management", icon: <Users className="h-4 w-4" /> },
  { href: "/admin/verification", label: "Creator verification", icon: <BadgeCheck className="h-4 w-4" /> },
  { href: "/admin/campaigns", label: "Campaigns", icon: <Megaphone className="h-4 w-4" /> },
  { href: "/admin/deals", label: "Deal monitoring", icon: <Briefcase className="h-4 w-4" /> },
  { href: "/admin/escrow", label: "Escrow monitoring", icon: <Wallet className="h-4 w-4" /> },
  { href: "/admin/disputes", label: "Disputes", icon: <Scale className="h-4 w-4" /> },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: <ShieldCheck className="h-4 w-4" /> },
  { href: "/admin/ai-moderation", label: "AI moderation", icon: <Bot className="h-4 w-4" /> },
  { href: "/admin/settings", label: "Platform settings", icon: <Settings className="h-4 w-4" /> },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("ADMIN");
  const notificationRows = await db.query.notifications.findMany({
    where: eq(notifications.userId, user.id),
    orderBy: [desc(notifications.createdAt)],
    limit: 10,
  });
  return (
    <DashboardFrame
      user={{ name: user.name, email: user.email, role: user.role }}
      navItems={navItems}
      notifications={notificationRows}
    >
      {children}
    </DashboardFrame>
  );
}