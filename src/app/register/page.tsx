import type { Metadata } from "next";
import { AuthShell } from "@/app/login/page";

export const metadata: Metadata = { title: "Create account — SpotlightLocal" };

export default function RegisterPage() {
  return <AuthShell mode="register" />;
}
