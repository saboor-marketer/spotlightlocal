import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/shell";
import { Badge, Button, Card } from "@/components/ui";
import type { Metadata } from "next";

const pages = ["pricing", "about", "features"];

export function generateStaticParams() {
  return pages.map((page) => ({ page }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const titles: Record<string, string> = {
    pricing: "Pricing",
    about: "About Us",
    features: "Features",
  };
  return { title: `${titles[page] ?? "SpotlightLocal"} — SpotlightLocal` };
}

export default async function PublicPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  if (!pages.includes(page)) notFound();

  return (
    <div className="min-h-screen bg-white">
      <PublicNavbar />
      {page === "pricing" ? <PricingPage /> : null}
      {page === "about" ? <AboutPage /> : null}
      {page === "features" ? <FeaturesPage /> : null}
      <PublicFooter />
    </div>
  );
}

function PricingPage() {
  return (
    <main>
      <section className="bg-gradient-to-b from-sky-50 to-white py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Badge tone="blue">Pricing</Badge>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
            Simple pricing for local growth
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Choose a plan for your business. Creator accounts are free. Billing is simulated in this MVP — no real charges.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 px-4 md:grid-cols-2 sm:px-6">
          <Card className="p-8">
            <p className="text-sm font-semibold text-slate-500">FREE PLAN</p>
            <p className="mt-3 text-4xl font-semibold text-slate-950">PKR 0<span className="text-base font-normal text-slate-500">/month</span></p>
            <p className="mt-2 text-sm text-slate-500">For businesses testing local creator marketing.</p>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {[
                "20 creator searches per month",
                "2 active campaigns",
                "Basic creator discovery",
                "Basic campaign management",
                "5 AI content reviews per month",
              ].map((item) => (
                <li key={item} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-emerald-500" />{item}</li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 block"><Button variant="outline" className="w-full" size="lg">Start for free</Button></Link>
          </Card>
          <Card className="relative border-blue-600 p-8 ring-2 ring-blue-100">
            <Badge tone="blue" className="absolute right-6 top-6">Recommended</Badge>
            <p className="text-sm font-semibold text-blue-700">PRO PLAN</p>
            <p className="mt-3 text-4xl font-semibold text-slate-950">PKR 4,999<span className="text-base font-normal text-slate-500">/month</span></p>
            <p className="mt-2 text-sm text-slate-500">For growing businesses running repeat campaigns.</p>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {[
                "500 creator searches per month",
                "25 active campaigns",
                "Advanced filters and enhanced smart ranking",
                "100 AI content reviews per month",
                "Campaign analytics and priority support",
              ].map((item) => (
                <li key={item} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-emerald-500" />{item}</li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 block"><Button className="w-full" size="lg">Choose Pro <ArrowRight className="h-4 w-4" /></Button></Link>
          </Card>
        </div>
        <div className="mx-auto mt-10 grid max-w-5xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
          {[
            ["5%", "Platform fee", "Charged only when mock escrow is released."],
            ["PKR 2,500", "Featured placement", "Per creator, per week. Configurable by admin."],
            ["0%", "Creator subscription", "Creators can join and apply for free."],
          ].map(([value, title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
              <p className="text-2xl font-semibold text-blue-700">{value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{title}</p>
              <p className="mt-1 text-xs text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold text-slate-950">Pricing FAQ</h2>
        <div className="mt-6 space-y-5">
          {[
            ["Is this real billing?", "No. The initial version uses clearly labelled mock billing and mock escrow so you can test the full workflow safely."],
            ["Can I change plans?", "Yes. Switch between Free and Pro from subscription settings. Plan limits apply immediately."],
            ["Do creators pay to join?", "No. Creators can create profiles, apply to campaigns and withdraw earnings without a subscription."],
          ].map(([question, answer]) => (
            <div key={question} className="rounded-xl border border-slate-200 p-5">
              <p className="font-semibold text-slate-900">{question}</p>
              <p className="mt-1 text-sm text-slate-600">{answer}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function AboutPage() {
  return (
    <main>
      <section className="bg-slate-950 py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Badge tone="sky">About SpotlightLocal</Badge>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Big-agency marketing, built for the corner shop</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
            We believe the most persuasive voice for a local business is a trusted creator who lives nearby. SpotlightLocal makes those partnerships simple, affordable and measurable.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold text-slate-950">Why we exist</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            Small businesses are told to "work with influencers," but discovery is noisy, pricing is opaque and trust is hard. Meanwhile, talented micro-creators with 1,000–10,000 followers have deeply local audiences and no easy way to meet nearby brands.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            SpotlightLocal closes that gap. A 5 km default search, transparent match scoring, structured campaigns and a safe deal workflow help both sides collaborate with confidence.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[["5 km", "Default radius"], ["1K–10K", "Creator audience"], ["5%", "Mock platform fee"]].map(([value, label]) => (
              <div key={label} className="rounded-xl bg-sky-50 p-4 text-center">
                <p className="text-xl font-semibold text-blue-700">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.pexels.com/photos/8357241/pexels-photo-8357241.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1000"
          alt="Creator filming a local story"
          className="h-full max-h-[480px] w-full rounded-3xl object-cover shadow-xl"
        />
      </section>
      <section className="bg-slate-50 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-3 sm:px-6">
          {[
            { icon: <MapPin className="h-5 w-5" />, title: "Local first", text: "Distance is a feature, not an afterthought. Every search starts from your business location." },
            { icon: <ShieldCheck className="h-5 w-5" />, title: "Trust by design", text: "Verification labels, clear deal states, audit logs and explainable ranking keep both sides informed." },
            { icon: <Users className="h-5 w-5" />, title: "Fair for creators", text: "Transparent pricing, free creator accounts and fast wallet visibility after approval." },
          ].map((value) => (
            <Card key={value.title} className="p-6">
              <div className="inline-flex rounded-xl bg-blue-50 p-2.5 text-blue-700">{value.icon}</div>
              <h3 className="mt-3 font-semibold text-slate-900">{value.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{value.text}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}

function FeaturesPage() {
  const groups = [
    {
      title: "For local businesses",
      icon: <Sparkles className="h-5 w-5" />,
      items: ["Business profile with GPS and category", "Interactive map + creator list discovery", "Budget, niche, platform and engagement filters", "Campaigns, proposals, invitations and deals", "Mock escrow funding and transaction history", "Free and Pro subscription settings"],
    },
    {
      title: "For micro-creators",
      icon: <BadgeCheck className="h-5 w-5" />,
      items: ["Creator profile with manual social metrics", "Availability, niches and starting price", "Campaign discovery and proposals", "Content submissions and revision workflow", "AI content checker with demo labelling", "Wallet and Easypaisa / JazzCash / bank withdrawals"],
    },
    {
      title: "For platform admins",
      icon: <ShieldCheck className="h-5 w-5" />,
      items: ["User management and suspension", "Creator verification review", "Campaign and deal monitoring", "Dispute resolution with mock refunds", "Withdrawal approval queue", "Platform fees and radius settings"],
    },
  ];
  return (
    <main className="bg-gradient-to-b from-sky-50 to-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <Badge tone="blue">Features</Badge>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">One marketplace, three purpose-built workspaces</h1>
          <p className="mt-4 text-slate-600">Every major workflow is connected to the Neon/PostgreSQL data layer through Next.js server actions.</p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {groups.map((group) => (
            <Card key={group.title} className="p-6">
              <div className="inline-flex rounded-xl bg-blue-50 p-2.5 text-blue-700">{group.icon}</div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">{group.title}</h2>
              <ul className="mt-4 space-y-3">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-slate-600">
                    <Check className="h-4 w-4 shrink-0 text-emerald-500" />{item}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
        <div className="mt-10 rounded-2xl bg-blue-700 p-8 text-center text-white">
          <h2 className="text-2xl font-semibold">See every feature in action</h2>
          <p className="mt-2 text-blue-100">Use a demo account to explore the full client, creator and admin workspaces.</p>
          <Link href="/login" className="mt-5 inline-block"><Button size="lg" className="bg-white text-blue-800 hover:bg-blue-50">Open demo <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      </div>
    </main>
  );
}
