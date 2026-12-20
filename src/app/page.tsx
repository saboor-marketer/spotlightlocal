import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bot,
  Briefcase,
  Building2,
  Check,
  ChevronRight,
  CircleDollarSign,
  Compass,
  Dumbbell,
  MapPin,
  MessageSquareText,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Target,
  Users,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react";
import { Logo, PublicFooter, PublicNavbar } from "@/components/shell";
import { Badge, Button, Card } from "@/components/ui";
import { formatMoney } from "@/lib/utils";

const HERO_IMAGE =
  "https://images.pexels.com/photos/4152464/pexels-photo-4152464.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200";

const categories = [
  { icon: <Utensils className="h-5 w-5" />, label: "Restaurants & cafes" },
  { icon: <ShoppingBag className="h-5 w-5" />, label: "Retail shops" },
  { icon: <Scissors className="h-5 w-5" />, label: "Beauty salons" },
  { icon: <Dumbbell className="h-5 w-5" />, label: "Fitness centers" },
  { icon: <Store className="h-5 w-5" />, label: "Local services" },
];

const features = [
  {
    icon: <Compass className="h-5 w-5" />,
    title: "Hyper-local discovery",
    description: "Find creators within a 2–10 km radius, with a 5 km default and real Haversine distance calculations.",
  },
  {
    icon: <Target className="h-5 w-5" />,
    title: "Smart match ranking",
    description: "Rank by distance, engagement, niche fit, rating, budget compatibility and availability — with clear explanations.",
  },
  {
    icon: <Briefcase className="h-5 w-5" />,
    title: "Campaign management",
    description: "Publish briefs, review proposals, shortlist creators, send invitations and turn accepted proposals into deals.",
  },
  {
    icon: <Bot className="h-5 w-5" />,
    title: "AI content review",
    description: "Score alignment, captions, CTAs and hashtags. Live AI when configured; always-labelled demo mode otherwise.",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Mock escrow workflow",
    description: "Fund, review, revise, approve and release with double-entry ledger records. Clearly simulated for the MVP.",
  },
  {
    icon: <Wallet className="h-5 w-5" />,
    title: "Wallet & withdrawals",
    description: "Track earnings and request Easypaisa, JazzCash or bank payouts with admin approval.",
  },
  {
    icon: <MessageSquareText className="h-5 w-5" />,
    title: "Deal collaboration",
    description: "Keep messages, deliverables, revision requests and approvals attached to every deal.",
  },
  {
    icon: <BarChart3 className="h-5 w-5" />,
    title: "Useful analytics",
    description: "See applications, spend, earnings and campaign performance without spreadsheet busywork.",
  },
];

const mockCreators = [
  { name: "Ayesha Khan", niche: "Food · Lifestyle", distance: "1.2 km", score: 94, followers: "6.2K", rate: "6.8%", price: 8000, tone: "bg-rose-500" },
  { name: "Maha Siddiqui", niche: "Beauty · Fashion", distance: "3.8 km", score: 89, followers: "4.3K", rate: "7.9%", price: 6000, tone: "bg-violet-500" },
  { name: "Daniyal Sheikh", niche: "Comedy · Food", distance: "2.7 km", score: 86, followers: "9.2K", rate: "9.1%", price: 14000, tone: "bg-amber-500" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <PublicNavbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-sky-50 via-white to-white" />
        <div className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <Badge tone="blue" className="px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" /> Now onboarding creators in Lahore
            </Badge>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Your neighborhood&apos;s best marketing is <span className="text-blue-700">already nearby.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              SpotlightLocal connects small businesses with trusted micro-creators within 5 km — affordable content, real local audiences, one simple workflow.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Start free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Explore live demo
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> Free plan available</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> No credit card</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> Verified local creators</span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-blue-950/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_IMAGE} alt="Local creator filming content" className="h-72 w-full object-cover sm:h-80" />
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Weekend Brunch Launch</p>
                    <p className="text-xs text-slate-500">Saffron & Steam Cafe · 5 km radius</p>
                  </div>
                  <Badge tone="green">3 matches</Badge>
                </div>
                <div className="mt-4 space-y-2">
                  {mockCreators.map((creator) => (
                    <div key={creator.name} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white ${creator.tone}`}>
                        {creator.name.split(" ").map((part) => part[0]).join("")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">{creator.name}</p>
                        <p className="text-xs text-slate-500">{creator.niche} · {creator.distance}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-blue-700">{creator.score}% match</p>
                        <p className="text-xs text-slate-500">from {formatMoney(creator.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                  <CircleDollarSign className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Creator payout</p>
                  <p className="text-sm font-semibold text-slate-900">{formatMoney(11400)} released</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-slate-400">
            Built for neighborhood businesses
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => (
              <div key={category.label} className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-sm font-medium text-slate-600 shadow-sm">
                <span className="text-blue-600">{category.icon}</span>
                {category.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="sky">How it works</Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            From nearby discovery to published content in days
          </h2>
          <p className="mt-3 text-slate-600">
            One workflow replaces scattered DMs, spreadsheets and payment uncertainty.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: <MapPin className="h-6 w-6" />,
              title: "Discover nearby creators",
              text: "Set your location and radius. Filter by niche, platform, followers, engagement, rating and budget. Smart ranking explains every match.",
            },
            {
              step: "02",
              icon: <Briefcase className="h-6 w-6" />,
              title: "Agree on a campaign",
              text: "Publish a brief, receive proposals or send invitations. Accept terms and create a deal with a clear deliverable and price.",
            },
            {
              step: "03",
              icon: <ShieldCheck className="h-6 w-6" />,
              title: "Review and release",
              text: "Fund mock escrow, review submitted content with AI assistance, request revisions and release payment when you're happy.",
            },
          ].map((item) => (
            <Card key={item.step} className="relative p-6">
              <span className="absolute right-5 top-4 text-4xl font-bold text-slate-100">{item.step}</span>
              <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">{item.icon}</div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="features" className="bg-slate-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Badge tone="sky">Platform features</Badge>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Everything you need for high-trust local collaborations
              </h2>
            </div>
            <Link href="/register" className="flex items-center gap-1 text-sm font-medium text-sky-300 hover:text-white">
              Create your free account <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700 hover:bg-slate-900">
                <div className="inline-flex rounded-xl bg-blue-500/15 p-2.5 text-sky-300">{feature.icon}</div>
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge tone="blue">Smart creator ranking</Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Not just nearby. <span className="text-blue-700">The right fit.</span>
            </h2>
            <p className="mt-4 text-slate-600">
              Every creator receives an explainable match score so you can compare with confidence.
            </p>
            <div className="mt-6 space-y-4">
              {[
                ["Distance relevance", "25%", "Prioritizes creators your customers can actually visit."],
                ["Engagement + niche match", "40%", "Values real interaction and relevant content over vanity metrics."],
                ["Rating, budget & availability", "35%", "Balances trust, affordability and readiness to collaborate."],
              ].map(([title, weight, text]) => (
                <div key={title} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sm font-semibold text-sky-800">
                    {weight}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{title}</p>
                    <p className="text-sm text-slate-500">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-blue-700 to-slate-950 p-6 text-white shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-200">Top recommendation</p>
                <p className="text-xl font-semibold">Ayesha Khan</p>
              </div>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-2xl font-semibold">
                94
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              {["1.2 km away", "6.8% engagement", "Food niche match", "4.8 ★ rating", "Within budget", "Available now"].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                  <Check className="h-4 w-4 text-sky-300" /> {item}
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl bg-white/10 p-4 text-sm text-blue-100">
              <p className="font-medium text-white">Why this match?</p>
              <p className="mt-1">Close to your cafe, strong food-niche engagement, excellent ratings and pricing that fits your PKR 15,000 budget.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="green">Simple pricing</Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">Start free. Upgrade when you grow.</h2>
            <p className="mt-3 text-slate-600">Mock billing for the MVP. No real charges.</p>
          </div>
          <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
            <Card className="p-7">
              <p className="text-sm font-semibold text-slate-500">FREE</p>
              <p className="mt-3 text-4xl font-semibold text-slate-950">PKR 0<span className="text-base font-normal text-slate-500">/month</span></p>
              <ul className="mt-6 space-y-3 text-sm text-slate-600">
                {["20 creator searches / month", "2 active campaigns", "Basic discovery & campaign tools", "5 AI content reviews / month"].map((item) => (
                  <li key={item} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-emerald-500" />{item}</li>
                ))}
              </ul>
              <Link href="/register" className="mt-7 block"><Button variant="outline" className="w-full">Start free</Button></Link>
            </Card>
            <Card className="relative border-blue-600 p-7 ring-2 ring-blue-100">
              <Badge tone="blue" className="absolute right-5 top-5">Most popular</Badge>
              <p className="text-sm font-semibold text-blue-700">PRO</p>
              <p className="mt-3 text-4xl font-semibold text-slate-950">PKR 4,999<span className="text-base font-normal text-slate-500">/month</span></p>
              <ul className="mt-6 space-y-3 text-sm text-slate-600">
                {["500 creator searches / month", "25 active campaigns", "Advanced filters & smart ranking", "100 AI reviews & campaign analytics", "Priority support"].map((item) => (
                  <li key={item} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-emerald-500" />{item}</li>
                ))}
              </ul>
              <Link href="/register" className="mt-7 block"><Button className="w-full">Start with Pro</Button></Link>
            </Card>
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">
            Platform transaction fee: 5% on released deals · Featured creator placement: PKR 2,500 / week (configurable)
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-slate-950 px-6 py-14 text-center text-white sm:px-12">
          <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="relative">
            <Users className="mx-auto h-10 w-10 text-sky-300" />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Your next local collaboration is around the corner</h2>
            <p className="mx-auto mt-3 max-w-xl text-blue-100">
              Join SpotlightLocal as a business or creator. Explore the complete workflow with one-click demo accounts.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/register"><Button size="lg" className="w-full bg-white text-blue-800 hover:bg-blue-50 sm:w-auto">Create free account</Button></Link>
              <Link href="/login"><Button size="lg" variant="outline" className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 sm:w-auto">Open demo dashboard</Button></Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
