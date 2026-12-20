"use client";

import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Button, ErrorMessage, Field, Input, Select, Textarea } from "@/components/ui";
import {
  saveClientProfileAction,
  saveCreatorProfileAction,
  type ActionState,
} from "@/lib/auth-actions";
import { BUSINESS_CATEGORIES, NICHES, PLATFORMS } from "@/lib/utils";
import { useRouter } from "next/navigation";

function useSaved(state: ActionState) {
  const [show, setShow] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (state.ok) {
      setShow(true);
      router.refresh();
      const timer = setTimeout(() => setShow(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [state, router]);
  return show;
}

type ClientDefaults = {
  name: string;
  businessName: string;
  category: string;
  address: string;
  lat: number | null;
  lng: number | null;
  logoUrl: string | null;
  marketingGoals: string;
  discoveryRadiusKm: number;
};

export function ClientProfileForm({ defaults }: { defaults: ClientDefaults }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    saveClientProfileAction,
    {}
  );
  const [radius, setRadius] = useState(defaults.discoveryRadiusKm);
  const saved = useSaved(state);

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="name">
          <Input id="name" name="name" defaultValue={defaults.name} required />
        </Field>
        <Field label="Business name" htmlFor="businessName">
          <Input id="businessName" name="businessName" defaultValue={defaults.businessName} required />
        </Field>
        <Field label="Business category" htmlFor="category">
          <Select id="category" name="category" defaultValue={defaults.category}>
            {BUSINESS_CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </Select>
        </Field>
        <Field label="Business address" htmlFor="address">
          <Input id="address" name="address" defaultValue={defaults.address} placeholder="Gulberg III, Lahore" />
        </Field>
        <Field label="Latitude" htmlFor="lat">
          <Input id="lat" name="lat" type="number" step="any" defaultValue={defaults.lat ?? 31.5204} />
        </Field>
        <Field label="Longitude" htmlFor="lng">
          <Input id="lng" name="lng" type="number" step="any" defaultValue={defaults.lng ?? 74.3587} />
        </Field>
      </div>
      <Field label="Business logo URL" htmlFor="logoUrl" hint="Paste a public image URL. Leave blank to use initials.">
        <Input id="logoUrl" name="logoUrl" defaultValue={defaults.logoUrl ?? ""} placeholder="https://..." />
      </Field>
      <Field label="Marketing goals" htmlFor="marketingGoals">
        <Textarea
          id="marketingGoals"
          name="marketingGoals"
          rows={3}
          defaultValue={defaults.marketingGoals}
          placeholder="What do you want to achieve with local creators?"
        />
      </Field>
      <Field label={`Default discovery radius: ${radius} km`} htmlFor="radiusKm">
        <input
          id="radiusKm"
          name="radiusKm"
          type="range"
          min={2}
          max={10}
          value={radius}
          onChange={(event) => setRadius(Number(event.target.value))}
          className="w-full accent-blue-700"
        />
        <div className="flex justify-between text-xs text-slate-400">
          <span>2 km</span>
          <span>5 km default</span>
          <span>10 km</span>
        </div>
      </Field>
      <ErrorMessage message={state.error} />
      {saved ? (
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-600">
          <CheckCircle2 className="h-4 w-4" /> Profile saved
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save business profile
      </Button>
    </form>
  );
}

type CreatorDefaults = {
  name: string;
  displayName: string;
  bio: string;
  profilePicture: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  followerCount: number;
  engagementRate: number;
  niches: string;
  location: string;
  lat: number | null;
  lng: number | null;
  availability: string;
  priceMin: number;
  priceMax: number;
};

export function CreatorProfileForm({ defaults }: { defaults: CreatorDefaults }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    saveCreatorProfileAction,
    {}
  );
  const saved = useSaved(state);

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name">
          <Input id="name" name="name" defaultValue={defaults.name} required />
        </Field>
        <Field label="Creator display name" htmlFor="displayName">
          <Input id="displayName" name="displayName" defaultValue={defaults.displayName} required />
        </Field>
      </div>
      <Field label="Bio" htmlFor="bio">
        <Textarea id="bio" name="bio" rows={3} defaultValue={defaults.bio} placeholder="Tell local businesses about your audience and content style." />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Profile picture URL" htmlFor="profilePicture">
          <Input id="profilePicture" name="profilePicture" defaultValue={defaults.profilePicture ?? ""} placeholder="https://..." />
        </Field>
        <Field label="Location" htmlFor="location">
          <Input id="location" name="location" defaultValue={defaults.location} placeholder="Gulberg, Lahore" />
        </Field>
        <Field label="Latitude" htmlFor="lat">
          <Input id="lat" name="lat" type="number" step="any" defaultValue={defaults.lat ?? 31.5204} />
        </Field>
        <Field label="Longitude" htmlFor="lng">
          <Input id="lng" name="lng" type="number" step="any" defaultValue={defaults.lng ?? 74.3587} />
        </Field>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-900">Social accounts</p>
        <p className="mt-0.5 text-xs text-slate-500">
          Manual entry is allowed for the MVP. Accounts are marked unverified until actually verified by an admin.
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <Field label="Instagram" htmlFor="instagram">
            <Input id="instagram" name="instagram" defaultValue={defaults.instagram ?? ""} placeholder="@handle" />
          </Field>
          <Field label="TikTok" htmlFor="tiktok">
            <Input id="tiktok" name="tiktok" defaultValue={defaults.tiktok ?? ""} placeholder="@handle" />
          </Field>
          <Field label="YouTube" htmlFor="youtube">
            <Input id="youtube" name="youtube" defaultValue={defaults.youtube ?? ""} placeholder="@channel" />
          </Field>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Followers" htmlFor="followerCount">
          <Input id="followerCount" name="followerCount" type="number" min={0} defaultValue={defaults.followerCount} />
        </Field>
        <Field label="Engagement rate (%)" htmlFor="engagementRate">
          <Input id="engagementRate" name="engagementRate" type="number" step="0.1" min={0} defaultValue={defaults.engagementRate} />
        </Field>
        <Field label="Starting price (PKR)" htmlFor="priceMin">
          <Input id="priceMin" name="priceMin" type="number" min={0} defaultValue={defaults.priceMin} />
        </Field>
        <Field label="Maximum price (PKR)" htmlFor="priceMax">
          <Input id="priceMax" name="priceMax" type="number" min={0} defaultValue={defaults.priceMax} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Content niches" htmlFor="niches" hint={`Comma separated. Suggestions: ${NICHES.slice(0, 6).join(", ")}`}>
          <Input id="niches" name="niches" defaultValue={defaults.niches} placeholder="Food, Lifestyle" />
        </Field>
        <Field label="Availability" htmlFor="availability">
          <Select id="availability" name="availability" defaultValue={defaults.availability}>
            <option value="AVAILABLE">Available</option>
            <option value="LIMITED">Limited availability</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </Select>
        </Field>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm font-semibold text-slate-900">Platform preview</p>
        <p className="mt-1 text-xs text-slate-500">
          Your profile appears in discovery with distance, match score, rating and starting price. Keep metrics accurate: unverified metrics are labelled as self-reported.
        </p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
          {PLATFORMS.map((platform) => (
            <span key={platform} className="rounded-full bg-slate-100 px-2.5 py-1">{platform}</span>
          ))}
        </div>
      </div>
      <ErrorMessage message={state.error} />
      {saved ? (
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-600">
          <CheckCircle2 className="h-4 w-4" /> Profile saved
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save creator profile
      </Button>
    </form>
  );
}