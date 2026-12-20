import { BadgeCheck } from "lucide-react";
import { db } from "@/db";
import { subscriptionPlans } from "@/db/schema";
import { Badge, Card, CardContent, PageHeader } from "@/components/ui";
import { ClientProfileForm } from "@/components/profile-forms";
import { SubscribeButton } from "@/components/subscription-button";
import { formatMoney } from "@/lib/utils";
import type { ClientSectionProps } from "@/app/client/types";

export function ProfileSection({ user, clientProfile }: ClientSectionProps) {
  return (
    <>
      <PageHeader title="Business profile" description="Your location powers nearby creator discovery and match scoring." />
      <Card className="max-w-4xl">
        <CardContent>
          <ClientProfileForm
            defaults={{
              name: user.name,
              businessName: clientProfile?.businessName ?? "",
              category: clientProfile?.category ?? "Restaurant & Cafe",
              address: clientProfile?.address ?? "",
              lat: clientProfile?.lat ?? null,
              lng: clientProfile?.lng ?? null,
              logoUrl: clientProfile?.logoUrl ?? null,
              marketingGoals: clientProfile?.marketingGoals ?? "",
              discoveryRadiusKm: clientProfile?.discoveryRadiusKm ?? 5,
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}

export async function SubscriptionSection({ clientProfile }: ClientSectionProps) {
  const plans = await db.query.subscriptionPlans.findMany({
    orderBy: [subscriptionPlans.priceMonthly],
  });
  const current = clientProfile?.subscriptionPlan ?? "FREE";
  return (
    <>
      <PageHeader title="Subscription" description="Choose the plan that fits your local marketing goals. Mock billing — no real charges." />
      <div className="grid gap-6 md:grid-cols-2">
        {plans.map((plan) => (
          <Card key={plan.id} className={plan.name === "PRO" ? "border-blue-600 ring-2 ring-blue-100" : ""}>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-blue-700">{plan.name}</p>
                {current === plan.name ? <Badge tone="green">Current plan</Badge> : null}
              </div>
              <p className="mt-3 text-3xl font-semibold text-slate-950">
                {formatMoney(plan.priceMonthly)}<span className="text-sm font-normal text-slate-500">/month</span>
              </p>
              <ul className="mt-5 space-y-2.5">
                {(Array.isArray(plan.features) ? (plan.features as string[]) : []).map((feature) => (
                  <li key={feature} className="flex gap-2 text-sm text-slate-600">
                    <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-500" />{feature}
                  </li>
                ))}
              </ul>
              <div className="mt-6"><SubscribeButton plan={plan.name} current={current === plan.name} /></div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}