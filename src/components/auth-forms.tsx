"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { ArrowRight, Briefcase, CheckCircle2, Loader2, UserRound } from "lucide-react";
import { Button, ErrorMessage, Field, Input } from "@/components/ui";
import {
  demoLoginAction,
  loginAction,
  registerAction,
  type ActionState,
} from "@/lib/auth-actions";
import { cn } from "@/lib/utils";

export function AuthForm({
  mode,
  demoEnabled = true,
}: {
  mode: "login" | "register";
  demoEnabled?: boolean;
}) {
  const router = useRouter();
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  const [role, setRole] = useState<"CLIENT" | "CREATOR">("CLIENT");

  useEffect(() => {
    if (state.ok && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div>
      <form action={formAction} className="space-y-4">
        {mode === "register" ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("CLIENT")}
                className={cn(
                  "rounded-xl border p-4 text-left transition",
                  role === "CLIENT"
                    ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-slate-300"
                )}
              >
                <Briefcase className="h-5 w-5 text-blue-700" />
                <p className="mt-2 text-sm font-semibold text-slate-900">I&apos;m a business</p>
                <p className="mt-0.5 text-xs text-slate-500">Find local creators</p>
              </button>
              <button
                type="button"
                onClick={() => setRole("CREATOR")}
                className={cn(
                  "rounded-xl border p-4 text-left transition",
                  role === "CREATOR"
                    ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-slate-300"
                )}
              >
                <UserRound className="h-5 w-5 text-blue-700" />
                <p className="mt-2 text-sm font-semibold text-slate-900">I&apos;m a creator</p>
                <p className="mt-0.5 text-xs text-slate-500">Work with local brands</p>
              </button>
            </div>
            <input type="hidden" name="role" value={role} />
            <Field label="Full name" htmlFor="name">
              <Input id="name" name="name" placeholder="Your name" required autoComplete="name" />
            </Field>
          </>
        ) : null}
        <Field label="Email address" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@business.com"
            required
            autoComplete="email"
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            placeholder={mode === "register" ? "At least 6 characters" : "Your password"}
            required
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />
        </Field>
        <ErrorMessage message={state.error} />
        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {mode === "login" ? "Sign in" : "Create account"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {demoEnabled ? (
        <>
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-400">OR EXPLORE DEMO</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {(
          [
            ["CLIENT", "Client demo"],
            ["CREATOR", "Creator demo"],
            ["ADMIN", "Admin demo"],
          ] as const
        ).map(([demoRole, label]) => (
          <Button
            key={demoRole}
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              const result = await demoLoginAction(demoRole);
              if (result.ok && result.redirectTo) {
                router.push(result.redirectTo);
                router.refresh();
              }
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">
        Demo password: <span className="font-mono">password123</span>. Demo data is seeded on first use.
      </p>
        </>
      ) : null}
      <p className="mt-5 text-center text-sm text-slate-600">
        {mode === "login" ? (
          <>
            New to SpotlightLocal?{" "}
            <Link href="/register" className="font-semibold text-blue-700 hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-blue-700 hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
      <div className="mt-4 flex items-start gap-2 rounded-lg bg-sky-50 p-3 text-xs text-sky-800">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          {mode === "login"
            ? "Secure session login. Your password is hashed and never stored in plain text."
            : "Choose your role to get a tailored dashboard. You can complete your profile after signup."}
        </span>
      </div>
    </div>
  );
}