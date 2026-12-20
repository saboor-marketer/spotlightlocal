import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider, type AuthUser } from "@/context/AuthContext";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpotlightLocal — Your Local Creator Marketplace",
  description:
    "Connect your local business with verified nearby micro-creators. Discover, collaborate, review content and pay through mock escrow.",
  icons: { icon: "/icon.svg" },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const authUser: AuthUser | null = user
    ? {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        clientProfile: user.clientProfile,
        creatorProfile: user.creatorProfile,
        wallet: user.wallet,
      }
    : null;

  return (
    <html lang="en">
      <body className="bg-white text-slate-900 antialiased">
        <AuthProvider user={authUser}>{children}</AuthProvider>
      </body>
    </html>
  );
}