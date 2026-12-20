import { relations } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable(
  "users",
  {
    id: id(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    role: text("role").notNull().default("CLIENT"),
    avatarUrl: text("avatar_url"),
    status: text("status").notNull().default("ACTIVE"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("users_role_idx").on(t.role)]
);

export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    token: text("token").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const clientProfiles = pgTable("client_profiles", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  businessName: text("business_name").notNull().default(""),
  category: text("category").notNull().default("Restaurant & Cafe"),
  address: text("address").notNull().default(""),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  logoUrl: text("logo_url"),
  marketingGoals: text("marketing_goals").notNull().default(""),
  subscriptionPlan: text("subscription_plan").notNull().default("FREE"),
  discoveryRadiusKm: integer("discovery_radius_km").notNull().default(5),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const creatorProfiles = pgTable(
  "creator_profiles",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull().default(""),
    bio: text("bio").notNull().default(""),
    profilePicture: text("profile_picture"),
    instagram: text("instagram"),
    tiktok: text("tiktok"),
    youtube: text("youtube"),
    followerCount: integer("follower_count").notNull().default(0),
    engagementRate: doublePrecision("engagement_rate").notNull().default(0),
    niches: text("niches").notNull().default(""),
    location: text("location").notNull().default(""),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    availability: text("availability").notNull().default("AVAILABLE"),
    priceMin: integer("price_min").notNull().default(0),
    priceMax: integer("price_max").notNull().default(0),
    rating: doublePrecision("rating").notNull().default(0),
    ratingCount: integer("rating_count").notNull().default(0),
    verified: boolean("verified").notNull().default(false),
    verificationStatus: text("verification_status").notNull().default("PENDING"),
    socialVerified: boolean("social_verified").notNull().default(false),
    completedDeals: integer("completed_deals").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("creator_location_idx").on(t.lat, t.lng),
    index("creator_availability_idx").on(t.availability),
  ]
);

export const socialAccounts = pgTable("social_accounts", {
  id: id(),
  creatorId: text("creator_id")
    .notNull()
    .references(() => creatorProfiles.id, { onDelete: "cascade" }),
  platform: text("platform").notNull(),
  handle: text("handle").notNull(),
  followers: integer("followers").notNull().default(0),
  engagementRate: doublePrecision("engagement_rate").notNull().default(0),
  verified: boolean("verified").notNull().default(false),
  createdAt: createdAt(),
});

export const campaigns = pgTable(
  "campaigns",
  {
    id: id(),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    objective: text("objective").notNull().default(""),
    targetAudience: text("target_audience").notNull().default(""),
    platform: text("platform").notNull().default("Instagram"),
    niche: text("niche").notNull().default(""),
    budget: integer("budget").notNull().default(0),
    paymentModel: text("payment_model").notNull().default("FIXED"),
    deliverables: text("deliverables").notNull().default(""),
    deadline: timestamp("deadline", { withTimezone: true }),
    radiusKm: integer("radius_km").notNull().default(5),
    status: text("status").notNull().default("OPEN"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("campaigns_client_idx").on(t.clientId),
    index("campaigns_status_idx").on(t.status),
  ]
);

export const campaignApplications = pgTable(
  "campaign_applications",
  {
    id: id(),
    campaignId: text("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    creatorId: text("creator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    proposal: text("proposal").notNull().default(""),
    price: integer("price").notNull().default(0),
    status: text("status").notNull().default("PENDING"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("campaign_creator_unique").on(t.campaignId, t.creatorId),
    index("applications_creator_idx").on(t.creatorId),
  ]
);

export const deals = pgTable(
  "deals",
  {
    id: id(),
    campaignId: text("campaign_id").references(() => campaigns.id, {
      onDelete: "set null",
    }),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    creatorId: text("creator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    amount: integer("amount").notNull().default(0),
    platformFee: integer("platform_fee").notNull().default(0),
    status: text("status").notNull().default("DRAFT"),
    escrowFunded: boolean("escrow_funded").notNull().default(false),
    revisionNote: text("revision_note"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("deals_client_idx").on(t.clientId),
    index("deals_creator_idx").on(t.creatorId),
    index("deals_status_idx").on(t.status),
  ]
);

export const dealDeliverables = pgTable("deal_deliverables", {
  id: id(),
  dealId: text("deal_id")
    .notNull()
    .references(() => deals.id, { onDelete: "cascade" }),
  kind: text("kind").notNull().default("CONTENT"),
  url: text("url"),
  caption: text("caption"),
  script: text("script"),
  hashtags: text("hashtags"),
  status: text("status").notNull().default("SUBMITTED"),
  aiReviewId: text("ai_review_id"),
  createdAt: createdAt(),
});

export const dealMessages = pgTable(
  "deal_messages",
  {
    id: id(),
    dealId: text("deal_id")
      .notNull()
      .references(() => deals.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("deal_messages_deal_idx").on(t.dealId)]
);

export const wallets = pgTable("escrow_accounts", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  availableBalance: integer("available_balance").notNull().default(0),
  pendingBalance: integer("pending_balance").notNull().default(0),
  escrowBalance: integer("escrow_balance").notNull().default(0),
  totalEarnings: integer("total_earnings").notNull().default(0),
  totalWithdrawn: integer("total_withdrawn").notNull().default(0),
  updatedAt: updatedAt(),
});

export const ledgerTransactions = pgTable(
  "ledger_transactions",
  {
    id: id(),
    reference: text("reference").notNull().unique(),
    idempotencyKey: text("idempotency_key").unique(),
    type: text("type").notNull(),
    amount: integer("amount").notNull(),
    status: text("status").notNull().default("COMPLETED"),
    meta: jsonb("meta"),
    createdAt: createdAt(),
  },
  (t) => [index("ledger_transactions_type_idx").on(t.type)]
);

export const ledgerEntries = pgTable(
  "ledger_entries",
  {
    id: id(),
    transactionId: text("transaction_id")
      .notNull()
      .references(() => ledgerTransactions.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    direction: text("direction").notNull(),
    amount: integer("amount").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("ledger_entries_transaction_idx").on(t.transactionId)]
);

export const paymentTransactions = pgTable(
  "payment_transactions",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dealId: text("deal_id").references(() => deals.id, { onDelete: "set null" }),
    type: text("type").notNull(),
    amount: integer("amount").notNull(),
    method: text("method").notNull().default("MOCK_ESCROW"),
    status: text("status").notNull().default("COMPLETED"),
    reference: text("reference").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("payment_transactions_user_idx").on(t.userId)]
);

export const withdrawalRequests = pgTable(
  "withdrawal_requests",
  {
    id: id(),
    creatorId: text("creator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    method: text("method").notNull(),
    accountDetails: jsonb("account_details"),
    status: text("status").notNull().default("PENDING"),
    adminNote: text("admin_note"),
    createdAt: createdAt(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
  },
  (t) => [index("withdrawals_creator_idx").on(t.creatorId)]
);

export const payoutMethods = pgTable("payout_methods", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  label: text("label").notNull(),
  details: jsonb("details"),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: createdAt(),
});

export const subscriptionPlans = pgTable("subscription_plans", {
  id: id(),
  name: text("name").notNull().unique(),
  priceMonthly: integer("price_monthly").notNull().default(0),
  searchLimit: integer("search_limit").notNull().default(20),
  campaignLimit: integer("campaign_limit").notNull().default(2),
  aiLimit: integer("ai_limit").notNull().default(5),
  features: jsonb("features").notNull().default([]),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

export const subscriptions = pgTable("subscriptions", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  planId: text("plan_id")
    .notNull()
    .references(() => subscriptionPlans.id, { onDelete: "restrict" }),
  status: text("status").notNull().default("ACTIVE"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  renewsAt: timestamp("renews_at", { withTimezone: true }),
});

export const aiReviews = pgTable("ai_reviews", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  dealId: text("deal_id").references(() => deals.id, { onDelete: "set null" }),
  campaignBrief: text("campaign_brief").notNull().default(""),
  caption: text("caption").notNull().default(""),
  script: text("script").notNull().default(""),
  hashtags: text("hashtags").notNull().default(""),
  mediaUrl: text("media_url"),
  overallScore: integer("overall_score").notNull().default(0),
  alignmentScore: integer("alignment_score").notNull().default(0),
  captionScore: integer("caption_score").notNull().default(0),
  ctaScore: integer("cta_score").notNull().default(0),
  hashtagScore: integer("hashtag_score").notNull().default(0),
  visualFeedback: text("visual_feedback").notNull().default(""),
  toneFeedback: text("tone_feedback").notNull().default(""),
  suggestions: jsonb("suggestions").notNull().default([]),
  safetyFlags: jsonb("safety_flags").notNull().default([]),
  confidence: integer("confidence").notNull().default(0),
  mode: text("mode").notNull().default("DEMO"),
  createdAt: createdAt(),
});

export const creatorReviews = pgTable("creator_reviews", {
  id: id(),
  creatorId: text("creator_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  clientId: text("client_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  dealId: text("deal_id").references(() => deals.id, { onDelete: "set null" }),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: createdAt(),
});

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    href: text("href"),
    read: boolean("read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user_idx").on(t.userId)]
);

export const disputes = pgTable("disputes", {
  id: id(),
  dealId: text("deal_id")
    .notNull()
    .references(() => deals.id, { onDelete: "cascade" }),
  raisedById: text("raised_by_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("OPEN"),
  resolution: text("resolution"),
  createdAt: createdAt(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    userId: text("user_id"),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    meta: jsonb("meta"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_logs_entity_idx").on(t.entity, t.entityId)]
);

export const platformSettings = pgTable("platform_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull().default({}),
  updatedAt: updatedAt(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  clientProfile: one(clientProfiles, {
    fields: [users.id],
    references: [clientProfiles.userId],
  }),
  creatorProfile: one(creatorProfiles, {
    fields: [users.id],
    references: [creatorProfiles.userId],
  }),
  wallet: one(wallets, {
    fields: [users.id],
    references: [wallets.userId],
  }),
  notifications: many(notifications),
}));

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  client: one(users, { fields: [campaigns.clientId], references: [users.id] }),
  applications: many(campaignApplications),
}));

export const campaignApplicationsRelations = relations(
  campaignApplications,
  ({ one }) => ({
    campaign: one(campaigns, {
      fields: [campaignApplications.campaignId],
      references: [campaigns.id],
    }),
    creator: one(users, {
      fields: [campaignApplications.creatorId],
      references: [users.id],
    }),
  })
);

export const dealsRelations = relations(deals, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [deals.campaignId],
    references: [campaigns.id],
  }),
  client: one(users, { fields: [deals.clientId], references: [users.id] }),
  creator: one(users, { fields: [deals.creatorId], references: [users.id] }),
  deliverables: many(dealDeliverables),
  messages: many(dealMessages),
}));

export const dealDeliverablesRelations = relations(dealDeliverables, ({ one }) => ({
  deal: one(deals, { fields: [dealDeliverables.dealId], references: [deals.id] }),
}));

export const dealMessagesRelations = relations(dealMessages, ({ one }) => ({
  deal: one(deals, { fields: [dealMessages.dealId], references: [deals.id] }),
  sender: one(users, { fields: [dealMessages.senderId], references: [users.id] }),
}));

export const clientProfilesRelations = relations(clientProfiles, ({ one }) => ({
  user: one(users, { fields: [clientProfiles.userId], references: [users.id] }),
}));

export const creatorProfilesRelations = relations(
  creatorProfiles,
  ({ one, many }) => ({
    user: one(users, { fields: [creatorProfiles.userId], references: [users.id] }),
    socialAccounts: many(socialAccounts),
  })
);

export const creatorReviewsRelations = relations(creatorReviews, ({ one }) => ({
  client: one(users, { fields: [creatorReviews.clientId], references: [users.id] }),
  creator: one(users, { fields: [creatorReviews.creatorId], references: [users.id] }),
}));

export const walletsRelations = relations(wallets, ({ one }) => ({
  user: one(users, { fields: [wallets.userId], references: [users.id] }),
}));

export const withdrawalRequestsRelations = relations(
  withdrawalRequests,
  ({ one }) => ({
    creator: one(users, {
      fields: [withdrawalRequests.creatorId],
      references: [users.id],
    }),
  })
);

export const aiReviewsRelations = relations(aiReviews, ({ one }) => ({
  user: one(users, { fields: [aiReviews.userId], references: [users.id] }),
  deal: one(deals, { fields: [aiReviews.dealId], references: [deals.id] }),
}));

export const disputesRelations = relations(disputes, ({ one }) => ({
  deal: one(deals, { fields: [disputes.dealId], references: [deals.id] }),
  raisedBy: one(users, { fields: [disputes.raisedById], references: [users.id] }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  plan: one(subscriptionPlans, {
    fields: [subscriptions.planId],
    references: [subscriptionPlans.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type ClientProfile = typeof clientProfiles.$inferSelect;
export type CreatorProfile = typeof creatorProfiles.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type CampaignApplication = typeof campaignApplications.$inferSelect;
export type Deal = typeof deals.$inferSelect;
export type DealMessage = typeof dealMessages.$inferSelect;
export type DealDeliverable = typeof dealDeliverables.$inferSelect;
export type Wallet = typeof wallets.$inferSelect;
export type AiReview = typeof aiReviews.$inferSelect;
export type WithdrawalRequest = typeof withdrawalRequests.$inferSelect;