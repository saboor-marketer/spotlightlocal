import { desc, eq } from "drizzle-orm";
import {
  BadgeCheck,
  Bot,
  Briefcase,
  Compass,
  LayoutDashboard,
  MessageSquare,
  Send,
  Star,
  UserRound,
  Wallet,
} from "lucide-react";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { DashboardFrame, type NavItem } from "@/components/shell";

const navItems: NavItem[] = [
  { href: "/creator", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/creator/campaigns", label: "Discover campaigns", icon: <Compass className="h-4 w-4" /> },
  { href: "/creator/applications", label: "My applications", icon: <Send className="h-4 w-4" /> },
  { href: "/creator/invitations", label: "Invitations", icon: <BadgeCheck className="h-4 w-4" /> },
  { href: "/creator/deals", label: "My deals", icon: <Briefcase className="h-4 w-4" /> },
  { href: "/creator/submissions", label: "Content submission", icon: <MessageSquare className="h-4 w-4" /> },
  { href: "/creator/ai-checker", label: "AI content checker", icon: <Bot className="h-4 w-4" /> },
  { href: "/creator/wallet", label: "Wallet & withdrawals", icon: <Wallet className="h-4 w-4" /> },
  { href: "/creator/reviews", label: "Reviews", icon: <Star className="h-4 w-4" /> },
  { href: "/creator/profile", label: "Creator profile", icon: <UserRound className="h-4 w-4" /> },
];

export default async function CreatorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("CREATOR");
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