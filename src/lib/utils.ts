export function cn(...inputs: Array<string | false | null | undefined>) {
  return inputs.filter(Boolean).join(" ");
}

export const CURRENCY = "PKR";

export function formatMoney(amount: number) {
  return `${CURRENCY} ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatNumber(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return `${value}`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export type RankableCreator = {
  lat: number | null;
  lng: number | null;
  engagementRate: number;
  niches: string;
  rating: number;
  ratingCount: number;
  priceMin: number;
  priceMax: number;
  availability: string;
  verified: boolean;
  followerCount: number;
};

export function rankCreator(
  creator: RankableCreator,
  options: {
    originLat: number;
    originLng: number;
    radiusKm: number;
    niche?: string;
    budget?: number;
  }
) {
  const distanceKm =
    creator.lat != null && creator.lng != null
      ? haversineKm(options.originLat, options.originLng, creator.lat, creator.lng)
      : options.radiusKm * 2;
  const distanceScore = Math.max(0, 100 - (distanceKm / options.radiusKm) * 100);
  const engagementScore = Math.min(100, (creator.engagementRate / 8) * 100);
  const niches = creator.niches.toLowerCase();
  const nicheScore = options.niche
    ? niches.includes(options.niche.toLowerCase())
      ? 100
      : 35
    : 70;
  const ratingScore = Math.min(100, (creator.rating / 5) * 100);
  const budget = options.budget ?? 0;
  const budgetScore =
    budget <= 0
      ? 75
      : creator.priceMin <= budget
        ? creator.priceMax >= budget
          ? 100
          : 80
        : Math.max(0, 100 - ((creator.priceMin - budget) / budget) * 100);
  const availabilityScore =
    creator.availability === "AVAILABLE"
      ? 100
      : creator.availability === "LIMITED"
        ? 55
        : 10;

  const score = Math.round(
    distanceScore * 0.25 +
      engagementScore * 0.2 +
      nicheScore * 0.2 +
      ratingScore * 0.15 +
      budgetScore * 0.1 +
      availabilityScore * 0.1
  );

  const reasons: string[] = [];
  reasons.push(`${distanceKm.toFixed(1)} km away`);
  if (creator.engagementRate >= 5) reasons.push("High engagement");
  if (nicheScore === 100) reasons.push("Niche match");
  if (creator.verified) reasons.push("Verified creator");
  if (creator.rating >= 4.5 && creator.ratingCount > 0) reasons.push("Top rated");
  if (availabilityScore === 100) reasons.push("Available now");

  return { score, distanceKm: Number(distanceKm.toFixed(2)), reasons };
}

export function parseNiches(niches: string) {
  return niches
    .split(",")
    .map((niche) => niche.trim())
    .filter(Boolean);
}

export const NICHES = [
  "Food",
  "Fashion",
  "Beauty",
  "Fitness",
  "Travel",
  "Lifestyle",
  "Technology",
  "Education",
  "Comedy",
  "Family",
];

export const PLATFORMS = ["Instagram", "TikTok", "YouTube"];
export const BUSINESS_CATEGORIES = [
  "Restaurant & Cafe",
  "Retail Shop",
  "Beauty Salon",
  "Fitness Center",
  "Local Services",
  "Health & Wellness",
  "Other",
];