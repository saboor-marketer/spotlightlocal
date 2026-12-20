"use client";

import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import { NICHES, PLATFORMS } from "@/lib/utils";

export function DiscoveryFilters({
  defaults,
}: {
  defaults: Record<string, string | undefined>;
}) {
  const [radius, setRadius] = useState(Number(defaults.radius ?? 5));
  return (
    <form action="/client/discover" method="get" className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input name="q" defaultValue={defaults.q ?? ""} placeholder="Search creators, niches or locations" className="pl-9" />
        </div>
        <Button type="submit">
          <SlidersHorizontal className="h-4 w-4" /> Apply filters
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <label className="flex items-center justify-between text-xs font-medium text-slate-600">
            Radius <span className="font-semibold text-blue-700">{radius} km</span>
          </label>
          <input
            type="range"
            name="radius"
            min={2}
            max={10}
            value={radius}
            onChange={(event) => setRadius(Number(event.target.value))}
            className="mt-1 w-full accent-blue-700"
          />
        </div>
        <Select name="niche" defaultValue={defaults.niche ?? ""} aria-label="Niche">
          <option value="">All niches</option>
          {NICHES.map((niche) => (
            <option key={niche} value={niche}>{niche}</option>
          ))}
        </Select>
        <Select name="platform" defaultValue={defaults.platform ?? ""} aria-label="Platform">
          <option value="">All platforms</option>
          {PLATFORMS.map((platform) => (
            <option key={platform} value={platform}>{platform}</option>
          ))}
        </Select>
        <Select name="availability" defaultValue={defaults.availability ?? ""} aria-label="Availability">
          <option value="">Any availability</option>
          <option value="AVAILABLE">Available now</option>
          <option value="LIMITED">Limited</option>
          <option value="UNAVAILABLE">Unavailable</option>
        </Select>
        <Select name="followers" defaultValue={defaults.followers ?? ""} aria-label="Minimum followers">
          <option value="">Any audience size</option>
          <option value="1000">1,000+ followers</option>
          <option value="3000">3,000+ followers</option>
          <option value="5000">5,000+ followers</option>
          <option value="8000">8,000+ followers</option>
        </Select>
        <Select name="rating" defaultValue={defaults.rating ?? ""} aria-label="Minimum rating">
          <option value="">Any rating</option>
          <option value="4">4.0+ rating</option>
          <option value="4.5">4.5+ rating</option>
          <option value="4.8">4.8+ rating</option>
        </Select>
        <Input name="budget" type="number" min={0} defaultValue={defaults.budget ?? ""} placeholder="Max budget (PKR)" aria-label="Maximum budget" />
        <Select name="payment" defaultValue={defaults.payment ?? ""} aria-label="Payment model">
          <option value="">Any payment model</option>
          <option value="FIXED">Fixed per post</option>
          <option value="COMMISSION">Commission</option>
          <option value="HYBRID">Hybrid</option>
        </Select>
      </div>
    </form>
  );
}