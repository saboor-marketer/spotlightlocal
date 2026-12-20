import { and, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import {
  aiReviews,
  campaignApplications,
  campaigns,
  clientProfiles,
  creatorProfiles,
  deals,
  ledgerTransactions,
  notifications,
  paymentTransactions,
  platformSettings,
  socialAccounts,
  subscriptionPlans,
  users,
  wallets,
} from "@/db/schema";

const DEMO_PASSWORD = "password123";
const DEMO_CLIENT_EMAIL = "client@spotlightlocal.app";
const DEMO_CREATOR_EMAIL = "creator@spotlightlocal.app";
const DEMO_ADMIN_EMAIL = "admin@spotlightlocal.app";

export const DEMO_ACCOUNTS = {
  CLIENT: DEMO_CLIENT_EMAIL,
  CREATOR: DEMO_CREATOR_EMAIL,
  ADMIN: DEMO_ADMIN_EMAIL,
};

export function isDemoModeEnabled() {
  return process.env.ENABLE_DEMO_MODE !== "false";
}

export async function ensureDemoData() {
  const existing = await db.query.users.findFirst({
    where: eq(users.email, DEMO_CLIENT_EMAIL),
  });
  if (existing) return;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await db.transaction(async (tx) => {
    const [client] = await tx
      .insert(users)
      .values({
        email: DEMO_CLIENT_EMAIL,
        passwordHash,
        name: "Hassan Raza",
        role: "CLIENT",
      })
      .returning();
    const [creator] = await tx
      .insert(users)
      .values({
        email: DEMO_CREATOR_EMAIL,
        passwordHash,
        name: "Ayesha Khan",
        role: "CREATOR",
      })
      .returning();
    await tx.insert(users).values({
      email: DEMO_ADMIN_EMAIL,
      passwordHash,
      name: "Platform Admin",
      role: "ADMIN",
    });

    await tx.insert(clientProfiles).values({
      userId: client.id,
      businessName: "Saffron & Steam Cafe",
      category: "Restaurant & Cafe",
      address: "Gulberg III, Lahore",
      lat: 31.5204,
      lng: 74.3587,
      marketingGoals: "Bring more weekday brunch customers and grow local awareness.",
      subscriptionPlan: "PRO",
      discoveryRadiusKm: 5,
    });

    const creatorRows = [
      {
        name: "Ayesha Khan",
        displayName: "Ayesha Khan",
        email: DEMO_CREATOR_EMAIL,
        bio: "Lahore foodie sharing honest cafe reviews and weekend brunch spots.",
        niches: "Food, Lifestyle",
        location: "Gulberg, Lahore",
        lat: 31.5251,
        lng: 74.3512,
        followers: 6200,
        engagement: 6.8,
        priceMin: 8000,
        priceMax: 15000,
        rating: 4.8,
        ratingCount: 24,
        instagram: "@ayeshakhan.eats",
        verified: true,
      },
      {
        name: "Bilal Ahmed",
        displayName: "Bilal Ahmed",
        email: "bilal@example.com",
        bio: "Fitness coach helping busy Lahoris train smarter.",
        niches: "Fitness, Health",
        location: "DHA Phase 5, Lahore",
        lat: 31.4702,
        lng: 74.4021,
        followers: 8400,
        engagement: 5.4,
        priceMin: 12000,
        priceMax: 22000,
        rating: 4.7,
        ratingCount: 18,
        instagram: "@bilalfit",
        verified: true,
      },
      {
        name: "Maha Siddiqui",
        displayName: "Maha Siddiqui",
        email: "maha@example.com",
        bio: "Beauty and skincare creator. Salons, spas and self-care.",
        niches: "Beauty, Fashion",
        location: "Johar Town, Lahore",
        lat: 31.4697,
        lng: 74.2728,
        followers: 4300,
        engagement: 7.9,
        priceMin: 6000,
        priceMax: 11000,
        rating: 4.9,
        ratingCount: 31,
        instagram: "@mahasiddiqui",
        verified: true,
      },
      {
        name: "Usman Tariq",
        displayName: "Usman Tariq",
        email: "usman@example.com",
        bio: "Street food explorer covering Lahore's hidden gems.",
        niches: "Food, Travel",
        location: "Model Town, Lahore",
        lat: 31.4834,
        lng: 74.3212,
        followers: 9800,
        engagement: 4.6,
        priceMin: 15000,
        priceMax: 25000,
        rating: 4.5,
        ratingCount: 12,
        instagram: "@usmaneats",
        verified: false,
      },
      {
        name: "Zara Noor",
        displayName: "Zara Noor",
        email: "zara@example.com",
        bio: "Modest fashion and everyday style inspiration.",
        niches: "Fashion, Lifestyle",
        location: "Bahria Town, Lahore",
        lat: 31.3671,
        lng: 74.1831,
        followers: 7100,
        engagement: 6.1,
        priceMin: 10000,
        priceMax: 18000,
        rating: 4.6,
        ratingCount: 15,
        instagram: "@zaranoor",
        verified: true,
      },
      {
        name: "Hamza Ali",
        displayName: "Hamza Ali",
        email: "hamza@example.com",
        bio: "Tech reviews and gadget tips for local buyers.",
        niches: "Technology, Education",
        location: "Wapda Town, Lahore",
        lat: 31.4412,
        lng: 74.2651,
        followers: 3500,
        engagement: 8.4,
        priceMin: 5000,
        priceMax: 9000,
        rating: 4.4,
        ratingCount: 9,
        instagram: "@hamzatech",
        verified: false,
      },
      {
        name: "Sana Malik",
        displayName: "Sana Malik",
        email: "sana@example.com",
        bio: "Family, parenting and wholesome local activities.",
        niches: "Family, Lifestyle",
        location: "Cantt, Lahore",
        lat: 31.5102,
        lng: 74.3441,
        followers: 5600,
        engagement: 5.9,
        priceMin: 7500,
        priceMax: 13000,
        rating: 4.7,
        ratingCount: 21,
        instagram: "@sanalife",
        verified: true,
      },
      {
        name: "Daniyal Sheikh",
        displayName: "Daniyal Sheikh",
        email: "daniyal@example.com",
        bio: "Comedy skits about everyday life in Lahore.",
        niches: "Comedy, Food",
        location: "Iqbal Town, Lahore",
        lat: 31.5001,
        lng: 74.2902,
        followers: 9200,
        engagement: 9.1,
        priceMin: 14000,
        priceMax: 20000,
        rating: 4.8,
        ratingCount: 27,
        instagram: "@daniyal laughs",
        verified: false,
      },
    ];

    const creatorIds: Record<string, string> = {};
    for (const row of creatorRows) {
      let userId: string;
      if (row.email === DEMO_CREATOR_EMAIL) {
        userId = creator.id;
      } else {
        const [user] = await tx
          .insert(users)
          .values({
            email: row.email,
            passwordHash,
            name: row.name,
            role: "CREATOR",
          })
          .returning();
        userId = user.id;
      }
      const [profile] = await tx
        .insert(creatorProfiles)
        .values({
          userId,
          displayName: row.displayName,
          bio: row.bio,
          niches: row.niches,
          location: row.location,
          lat: row.lat,
          lng: row.lng,
          followerCount: row.followers,
          engagementRate: row.engagement,
          priceMin: row.priceMin,
          priceMax: row.priceMax,
          rating: row.rating,
          ratingCount: row.ratingCount,
          instagram: row.instagram,
          verified: row.verified,
          verificationStatus: row.verified ? "VERIFIED" : "PENDING",
          availability: "AVAILABLE",
          completedDeals: row.ratingCount,
        })
        .returning();
      creatorIds[row.email] = userId;
      await tx.insert(socialAccounts).values({
        creatorId: profile.id,
        platform: "Instagram",
        handle: row.instagram,
        followers: row.followers,
        engagementRate: row.engagement,
        verified: row.verified,
      });
      if (row.email !== DEMO_CREATOR_EMAIL) {
        await tx.insert(wallets).values({ userId });
      }
    }

    await tx.insert(wallets).values([
      { userId: client.id, availableBalance: 500000 },
      {
        userId: creator.id,
        availableBalance: 11400,
        totalEarnings: 11400,
        pendingBalance: 8000,
      },
    ]);

    await tx
      .insert(subscriptionPlans)
      .values([
        {
          name: "FREE",
          priceMonthly: 0,
          searchLimit: 20,
          campaignLimit: 2,
          aiLimit: 5,
          features: [
            "20 creator searches / month",
            "2 active campaigns",
            "Basic creator discovery",
            "Basic campaign management",
            "5 AI content reviews / month",
          ],
        },
        {
          name: "PRO",
          priceMonthly: 4999,
          searchLimit: 500,
          campaignLimit: 25,
          aiLimit: 100,
          features: [
            "500 creator searches / month",
            "25 active campaigns",
            "Advanced filters & smart ranking",
            "Campaign analytics",
            "100 AI content reviews / month",
            "Priority support",
          ],
        },
      ])
      .onConflictDoNothing();

    const [campaign] = await tx
      .insert(campaigns)
      .values({
        clientId: client.id,
        title: "Weekend Brunch Launch",
        description:
          "Invite a local food creator to experience our new weekend brunch menu and share an honest reel plus stories.",
        objective: "Drive 100+ brunch visits in the first month",
        targetAudience: "Food lovers aged 20–35 within 5 km",
        platform: "Instagram",
        niche: "Food",
        budget: 15000,
        paymentModel: "FIXED",
        deliverables: "1 Instagram Reel (30–45s) + 3 Stories with location tag",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        radiusKm: 5,
        status: "OPEN",
      })
      .returning();

    await tx.insert(campaigns).values({
      clientId: client.id,
      title: "Student Coffee Combo",
      description: "Promote our affordable student coffee combo near campus.",
      objective: "Increase weekday afternoon footfall",
      targetAudience: "University students",
      platform: "TikTok",
      niche: "Food",
      budget: 9000,
      paymentModel: "HYBRID",
      deliverables: "1 TikTok video + 1 Instagram story",
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      radiusKm: 5,
      status: "OPEN",
    });

    await tx.insert(campaignApplications).values([
      {
        campaignId: campaign.id,
        creatorId: creator.id,
        proposal:
          "I would love to cover your brunch launch with a cinematic reel and honest tasting notes. My audience is 80% Lahore-based food lovers.",
        price: 12000,
        status: "SHORTLISTED",
      },
      {
        campaignId: campaign.id,
        creatorId: creatorIds["usman@example.com"],
        proposal: "Street-food style walkthrough of the brunch menu with a special offer code.",
        price: 14500,
        status: "PENDING",
      },
    ]);

    const [releasedDeal] = await tx
      .insert(deals)
      .values({
        campaignId: campaign.id,
        clientId: client.id,
        creatorId: creator.id,
        title: "Brunch tasting reel — Ayesha",
        amount: 12000,
        platformFee: 600,
        status: "RELEASED",
        escrowFunded: true,
      })
      .returning();

    await tx.insert(deals).values({
      campaignId: campaign.id,
      clientId: client.id,
      creatorId: creatorIds["usman@example.com"],
      title: "Brunch street-food feature — Usman",
      amount: 14500,
      platformFee: 725,
      status: "FUNDED_ESCROW",
      escrowFunded: true,
    });

    await tx.insert(ledgerTransactions).values({
      reference: `seed-release-${releasedDeal.id.slice(0, 8)}`,
      type: "ESCROW_RELEASE",
      amount: 12000,
      meta: { dealId: releasedDeal.id, demo: true },
    });
    await tx.insert(paymentTransactions).values([
      {
        userId: creator.id,
        dealId: releasedDeal.id,
        type: "ESCROW_RELEASE",
        amount: 11400,
        method: "MOCK_ESCROW",
        reference: `release-${releasedDeal.id}`,
      },
      {
        userId: client.id,
        dealId: releasedDeal.id,
        type: "ESCROW_FUND",
        amount: 12000,
        method: "MOCK_ESCROW",
        reference: `fund-${releasedDeal.id}`,
      },
    ]);

    await tx.insert(aiReviews).values({
      userId: creator.id,
      dealId: releasedDeal.id,
      campaignBrief: "Weekend brunch launch reel",
      caption: "Brunch just got a whole lot better in Lahore! Come hungry, leave happy.",
      hashtags: "#LahoreBrunch #SaffronAndSteam #FoodieLahore",
      overallScore: 86,
      alignmentScore: 90,
      captionScore: 84,
      ctaScore: 78,
      hashtagScore: 88,
      visualFeedback: "Bright food close-ups match the campaign mood.",
      toneFeedback: "Warm, conversational and on-brand.",
      suggestions: [
        "Add a clear location tag and booking CTA.",
        "Mention the weekend timing in the first three seconds.",
      ],
      safetyFlags: [],
      confidence: 82,
      mode: "DEMO",
    });

    await tx.insert(notifications).values([
      {
        userId: client.id,
        title: "New creator application",
        body: "Usman Tariq applied to Weekend Brunch Launch.",
        href: "/client/applications",
      },
      {
        userId: creator.id,
        title: "Application shortlisted",
        body: "Saffron & Steam Cafe shortlisted your application.",
        href: "/creator/applications",
      },
    ]);

    await tx
      .insert(platformSettings)
      .values([
        { key: "transaction_fee_percent", value: 5 },
        { key: "default_radius_km", value: 5 },
        { key: "featured_creator_price", value: 2500 },
        { key: "demo_mode", value: true },
      ])
      .onConflictDoNothing();
  });
}

export async function getDemoUserId(role: "CLIENT" | "CREATOR" | "ADMIN") {
  const email = DEMO_ACCOUNTS[role];
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  return user?.id ?? null;
}

export async function findUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: and(eq(users.email, email.toLowerCase())),
  });
}