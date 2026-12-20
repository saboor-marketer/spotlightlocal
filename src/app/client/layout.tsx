import { desc, eq } from "drizzle-orm";
import {
  Briefcase,
  Compass,
  CreditCard,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { DashboardFrame, type NavItem } from "@/components/shell";

const navItems: NavItem[] = [
  { href: "/client", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/client/discover", label: "Discover creators", icon: <Compass className="h-4 w-4" /> },
  { href: "/client/campaigns", label: "Campaigns", icon: <Megaphone className="h-4 w-4" /> },
  { href: "/client/applications", label: "Applications", icon: <Users className="h-4 w-4" /> },
  { href: "/client/deals", label: "Deals", icon: <Briefcase className="h-4 w-4" /> },
  { href: "/client/messages", label: "Messages", icon: <MessageSquare className="h-4 w-4" /> },
  { href: "/client/escrow", label: "Escrow & payments", icon: <Wallet className="h-4 w-4" /> },
  { href: "/client/subscription", label: "Subscription", icon: <CreditCard className="h-4 w-4" /> },
  { href: "/client/profile", label: "Business profile", icon: <Settings className="h-4 w-4" /> },
];

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("CLIENT");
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