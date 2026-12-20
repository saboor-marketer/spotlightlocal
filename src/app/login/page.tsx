import Link from "next/link";
import type { Metadata } from "next";
import { BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/shell";
import { AuthForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Log in — SpotlightLocal" };

export default function LoginPage() {
  return <AuthShell mode="login" />;
}

export function AuthShell({ mode }: { mode: "login" | "register" }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div className="max-w-lg">
          <h1 className="text-4xl font-semibold leading-tight">
            {mode === "login" ? "Welcome back to your local growth engine." : "Your next local collaboration starts here."}
          </h1>
          <p className="mt-4 text-lg text-slate-300">
            Discover nearby micro-creators, run campaigns, review content and manage mock escrow in one place.
          </p>
          <div className="mt-10 space-y-4">
            {[
              [MapPin, "5 km default discovery radius"],
              [BadgeCheck, "Verified creator badges and transparent metrics"],
              [ShieldCheck, "Structured deals, revisions and audit trails"],
            ].map(([Icon, text]) => (
              <div key={String(text)} className="flex items-center gap-3 text-slate-200">
                <div className="rounded-lg bg-white/10 p-2"><Icon className="h-5 w-5 text-sky-300" /></div>
                <span className="text-sm">{String(text)}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} SpotlightLocal · Demo platform with simulated payments</p>
      </div>
      <div className="flex items-center justify-center bg-slate-50 px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-semibold text-slate-950">
              {mode === "login" ? "Sign in to your account" : "Create your account"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {mode === "login" ? "Use your email or jump into a demo workspace." : "Choose your role and start in under a minute."}
            </p>
            <div className="mt-6">
              <AuthForm
                mode={mode}
                demoEnabled={process.env.ENABLE_DEMO_MODE !== "false"}
              />
            </div>
          </div>
          <p className="mt-5 text-center text-xs text-slate-500">
            <Link href="/" className="hover:text-blue-700">← Back to homepage</Link>
          </p>
        </div>
      </div>
    </div>
  );
}