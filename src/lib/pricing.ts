/** Shared fixed USD/GBP prices. Display localization never changes billing. */

export type Money = { usd: number; gbp: number };

/**
 * `name` is what visitors see. `intakeName` is the identifier the n8n intake
 * workflow validates and stores, so it must not change without updating that workflow.
 */
export const CONSULTATION_TIERS = {
  snapshot: {
    name: "Quick Look",
    intakeName: "Snapshot",
    duration: "1 Day",
    price: { usd: 149, gbp: 109 } satisfies Money,
    description: "A first look at your business, your top three ways to save time, and a clear next step.",
    features: [
      "One day of your work mapped, with a short daily check-in",
      "Your top 3 automation opportunities, ranked by time saved",
      "Estimated hours saved each week",
      "Your tools and routines recorded, so a build starts where your report ends",
      "Your fee credited towards your build",
    ],
    available: true,
    popular: false,
  },
  routine: {
    name: "Working Week",
    intakeName: "Routine Map",
    duration: "1 Week",
    price: { usd: 390, gbp: 290 } satisfies Money,
    description: "A full working week mapped, with your routines and tools, and a ranked plan of what to automate first.",
    features: [
      "A full working week mapped, day by day",
      "Your daily routine and schedule mapped",
      "Where your time goes, and which tools you use",
      "A ranked automation plan: what to build first, next and later",
      "Estimated hours and money saved for each automation",
      "Your fee credited towards your build",
    ],
    available: true,
    popular: false,
  },
  deep: {
    name: "Full Picture",
    intakeName: "Deep Audit",
    duration: "1 Month",
    price: { usd: 990, gbp: 750 } satisfies Money,
    description: "A full month of your business analysed. We are still building the tools for this one. Available now as a beta, on quotation.",
    features: [
      "A full month mapped, including monthly tasks such as invoicing and reporting",
      "Complete workflow and tools analysis",
      "Estimated hours and money saved per automation",
    ],
    available: false,
    popular: false,
  },
} as const;

/** The consultation options visitors can book today. Full Picture is in beta, on quotation only. */
export const BOOKABLE_TIERS = [CONSULTATION_TIERS.snapshot, CONSULTATION_TIERS.routine] as const;
export const FULL_PICTURE_NOTE = "Coming soon. We are still building the tools for a full month. Ask us about the beta, available on quotation.";

export type PackageId = "launch" | "grow" | "scale";
export type AppPlanId = "app-simple" | "app-standard" | "app-complete";
export type SocialPlanId = "social-basic" | "social-plus" | "social-full";
export type PlanId = PackageId | AppPlanId | SocialPlanId;

export type Package = {
  id: PackageId;
  name: string;
  tagline: string;
  forWho: string;
  setup: Money;
  monthly: Money;
  /** true → show "from" in front of the price */
  from?: boolean;
  popular?: boolean;
  launchTime: string;
  changeHours: number;
  features: string[];
};

/**
 * An app or social plan.
 * `build` is paid once, before we start, and INCLUDES the customer's first month.
 * `monthly` starts from month two.
 */
export type Plan = {
  id: AppPlanId | SocialPlanId;
  kind: "app" | "social";
  name: string;
  tagline: string;
  forWho: string;
  build: Money;
  monthly: Money;
  popular?: boolean;
  features: string[];
};

/** Update by hand each month. Shown as "Now booking builds for {NEXT_AVAILABLE}". Only say it if it's true. */
export const NEXT_AVAILABLE = "December";

/* ------------------------------------------------------------------ *
 * App plans — the headline offer
 * ------------------------------------------------------------------ */

export const appPlans: Plan[] = [
  {
    id: "app-simple",
    kind: "app",
    name: "Rise App",
    tagline: "Your business in an app people can open on their phone",
    forWho: "You want somewhere that is yours, that looks right on a phone, without the fuss.",
    build: { usd: 299, gbp: 239 },
    monthly: { usd: 99, gbp: 79 },
    features: [
      "3 to 5 screens",
      "Shows your information, photos and contact details",
      "No sign-in needed",
      "Works on every phone, nothing to download",
      "We keep it running and fix anything that breaks",
    ],
  },
  {
    id: "app-standard",
    kind: "app",
    name: "Climb App",
    tagline: "An app your customers sign in to, with their own details saved",
    forWho: "Your customers come back, and you want them to pick up where they left off.",
    build: { usd: 449, gbp: 329 },
    monthly: { usd: 149, gbp: 109 },
    popular: true,
    features: [
      "Up to about 10 screens",
      "Customers sign in with an email and password",
      "Their details are saved and come back next time",
      "Send them notifications",
      "A simple screen for you to manage it all",
    ],
  },
  {
    id: "app-complete",
    kind: "app",
    name: "Summit App",
    tagline: "An app that takes bookings or payments and talks to your other tools",
    forWho: "You want the app to do the work: take the booking, take the money, update your systems.",
    build: { usd: 899, gbp: 659 },
    monthly: { usd: 299, gbp: 219 },
    features: [
      "Up to about 20 screens",
      "Everything in the Climb App",
      "Take payments or bookings",
      "Connects to the tools you already use",
      "Reports so you can see what is happening",
    ],
  },
];

/* ------------------------------------------------------------------ *
 * Social plans
 * ------------------------------------------------------------------ */

export const socialPlans: Plan[] = [
  {
    id: "social-basic",
    kind: "social",
    name: "Rise Social",
    tagline: "We keep two of your pages active, so you never have to think about it",
    forWho: "Your pages have gone quiet and you have no time to feed them.",
    build: { usd: 199, gbp: 159 },
    monthly: { usd: 99, gbp: 79 },
    features: [
      "2 platforms, for example Facebook and Instagram",
      "12 posts a month, written and posted for you",
      "You approve the month's posts before anything goes out",
    ],
  },
  {
    id: "social-plus",
    kind: "social",
    name: "Climb Social",
    tagline: "More posts, more places, and a monthly note on how it is going",
    forWho: "You want to be seen every week, on the places your customers actually use.",
    build: { usd: 399, gbp: 299 },
    monthly: { usd: 199, gbp: 149 },
    popular: true,
    features: [
      "3 platforms",
      "20 posts a month, written and posted for you",
      "You approve the month's posts before anything goes out",
      "A short report every month in plain words",
    ],
  },
  {
    id: "social-full",
    kind: "social",
    name: "Summit Social",
    tagline: "A post every day and replies handled for you",
    forWho: "You want your pages busy every day, and messages answered without you.",
    build: { usd: 599, gbp: 439 },
    monthly: { usd: 299, gbp: 219 },
    features: [
      "5 platforms",
      "A post every day",
      "Common questions and messages answered automatically",
      "You approve the month's posts before anything goes out",
      "A short report every month in plain words",
    ],
  },
];

export const allPlans: Plan[] = [...appPlans, ...socialPlans];
export const getPlan = (id: AppPlanId | SocialPlanId) => allPlans.find((p) => p.id === id) ?? appPlans[0] as Plan;

/* ------------------------------------------------------------------ *
 * Website packages — secondary, under "More services".
 * Same rules as the plans: the setup fee includes month one, no contract.
 * Part of the founding offer.
 * ------------------------------------------------------------------ */

export const packages: Package[] = [
  {
    id: "launch",
    name: "Rise Website",
    tagline: "A website that brings in enquiries",
    forWho: "You need a fast, professional website that makes people pick up the phone.",
    setup: { usd: 449, gbp: 329 },
    monthly: { usd: 149, gbp: 109 },
    launchTime: "Live in about 2 weeks",
    changeHours: 1,
    features: [
      "Up to 6 pages, designed for phones first",
      "Enquiries sent straight to your phone and inbox",
      "Google Business Profile set up properly",
      "Hosting, security and daily backups",
      "Up to 1 hour of changes every month",
    ],
  },
  {
    id: "grow",
    name: "Climb Website",
    tagline: "Website + the automations that stop leads going cold",
    forWho: "You're busy, and enquiries slip through while you're working.",
    setup: { usd: 899, gbp: 659 },
    monthly: { usd: 299, gbp: 219 },
    popular: true,
    launchTime: "Live in 3–4 weeks",
    changeHours: 2,
    features: [
      "Everything in Rise Website, up to 10 pages",
      "Online booking that fills your diary",
      "Automatic text back when you miss a call",
      "Quotes followed up for you",
      "Review requests after every job",
      "Every lead saved to your CRM",
      "Up to 3 automations + a monthly results email",
      "Up to 2 hours of changes every month",
    ],
  },
  {
    id: "scale",
    name: "Summit Website",
    tagline: "Everything, plus an AI assistant",
    forWho: "You want customers answered day and night and your tools working as one.",
    setup: { usd: 1199, gbp: 899 },
    monthly: { usd: 399, gbp: 299 },
    launchTime: "Live in 4–6 weeks",
    changeHours: 4,
    features: [
      "Everything in Climb Website, up to 15 pages",
      "An AI assistant trained on your business",
      "Answers customers 24/7, hands hot leads to you",
      "Up to 6 automations",
      "Connects to tools like Xero, HubSpot or WhatsApp",
      "Priority same-day replies",
      "Up to 4 hours of changes every month",
    ],
  },
];

export const getPackage = (id: PackageId) => packages.find((p) => p.id === id) ?? packages[0] as Package;

/* ------------------------------------------------------------------ *
 * Extras — never part of a headline price
 * ------------------------------------------------------------------ */

export const extras = {
  audit: {
    name: "Automation Audit",
    copy: "Not sure what to automate first? We map your week, find the time-wasters and hand you a clear, priced plan.",
    price: { usd: 490, gbp: 370 } as Money,
    note: "Deducted from your build fee if you go ahead, up to the full build fee",
  },
  /**
   * Publishing on Google Play and the App Store, in the CUSTOMER'S OWN store
   * accounts. They pay Apple and Google direct. Apple and Google decide whether
   * and when an app is approved, so never promise a date for this.
   */
  storePublishing: {
    name: "Put your app in the app stores",
    copy: "We publish your finished app on Google Play and the App Store, in your own accounts, so the app belongs to you.",
    price: { usd: 390, gbp: 290 } as Money,
    note: "Price confirmed once we check your app qualifies. You pay Apple $99 a year and Google $25 once. Apple and Google decide approval and timing, so nobody can promise a date.",
  },
};

/* ------------------------------------------------------------------ *
 * Discounts, the founding offer and capacity
 * ------------------------------------------------------------------ */

/** An app plan and a social plan together: this much off the combined monthly price. */
export const BUNDLE_DISCOUNT = 0.1;

/**
 * Founding-client offer. Update `taken` by hand each time a founding client signs.
 * When taken reaches total, the offer disappears from the site automatically.
 *
 * The deal: no build fee at all. Instead they pay their first `monthsUpFront`
 * months in advance, at a monthly price `monthlyDiscount` lower, locked for as
 * long as they stay. Applies to apps, social media and websites.
 */
export const FOUNDING_OFFER = {
  total: 5,
  taken: 1,
  /** No build fee for founding clients. */
  buildFeeWaived: true,
  /** 30% off the monthly price, locked for as long as they stay. */
  monthlyDiscount: 0.3,
  /** Paid in advance instead of a build fee. */
  monthsUpFront: 3,
  ask: "a short testimonial and permission to feature your project as a case study",
  /** Last day of the offer (inclusive). The offer also closes early if all spots are taken. */
  endsOn: "2026-12-31",
  endsLabel: "31 December",
  /** One line, used wherever the offer is summarised. */
  summary: "No build fee. Your first 3 months up front, then 30% off every month for as long as you stay.",
  /** The shortest honest version, for badges and bars. */
  short: "No build fee + 30% off every month",
};

export const foundingSpotsLeft = () => Math.max(0, FOUNDING_OFFER.total - FOUNDING_OFFER.taken);
/** Whole days left, counting today. 0 once the end date has passed. */
export const foundingDaysLeft = (now: Date = new Date()) => {
  const end = new Date(`${FOUNDING_OFFER.endsOn}T23:59:59`);
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000));
};
export const foundingOfferActive = () => foundingSpotsLeft() > 0 && foundingDaysLeft() > 0;

/** Monthly price after the founding discount, rounded to a clean number. */
export const foundingMonthly = (m: Money): Money => ({
  usd: Math.round(m.usd * (1 - FOUNDING_OFFER.monthlyDiscount)),
  gbp: Math.round(m.gbp * (1 - FOUNDING_OFFER.monthlyDiscount)),
});

/** What a founding client pays up front: their first few months, no build fee. */
export const foundingUpFront = (m: Money): Money => {
  const monthly = foundingMonthly(m);
  return {
    usd: monthly.usd * FOUNDING_OFFER.monthsUpFront,
    gbp: monthly.gbp * FOUNDING_OFFER.monthsUpFront,
  };
};

/** How many builds we take on at once. Everyone after that joins a queue. */
export const CAPACITY = {
  maxInProgress: 3,
  /**
   * How many clients are in progress right now (Accepted, Preview ready, Call
   * done, Paid or Building). UPDATE BY HAND, the same way FOUNDING_OFFER.taken
   * works. When this reaches maxInProgress the form tells new visitors their
   * place in the queue instead of promising an immediate start.
   */
  inProgressNow: 0,
  /** Rough working days from payment to handover. Used for the queue estimate only. */
  typicalBuildDays: 7,
};

/* ------------------------------------------------------------------ *
 * The estimate
 *
 * Order matters and must not change:
 *   add the monthly prices → take off the bundle discount →
 *   take off the founding discount → round.
 * ------------------------------------------------------------------ */

export type EstimateInput = {
  appPlanId?: AppPlanId;
  socialPlanId?: SocialPlanId;
  websitePlanId?: PackageId;
  isFounding: boolean;
};

export type Estimate = {
  /** Paid once, before we build. */
  payNow: Money;
  /** Why that figure, in plain words. */
  payNowReason: string;
  /** Paid every month after that. */
  monthly: Money;
  /** The monthly price before any discount, so we can show the saving. */
  monthlyBeforeDiscount: Money;
  /** How much they save every month. Zero if nothing applies. */
  monthlySaving: Money;
  /** How much they save on the build fee. Zero if nothing applies. */
  buildSaving: Money;
  /** True when an app plan and a social plan are taken together. */
  hasBundle: boolean;
  /** First twelve months, for internal planning. Not shown on the site. */
  firstYearTotal: Money;
};

export const FREE_PRICE: Money = { usd: 0, gbp: 0 };
const zero = FREE_PRICE;
const add = (a: Money, b: Money): Money => ({ usd: a.usd + b.usd, gbp: a.gbp + b.gbp });
const times = (m: Money, n: number): Money => ({ usd: m.usd * n, gbp: m.gbp * n });
const minus = (a: Money, b: Money): Money => ({ usd: a.usd - b.usd, gbp: a.gbp - b.gbp });
const roundMoney = (m: Money): Money => ({
  usd: Math.round(m.usd),
  gbp: Math.round(m.gbp),
});
/** Bundle prices round UP to the next whole unit, never down. */
const roundUpMoney = (m: Money): Money => ({
  usd: Math.ceil(m.usd - 1e-9),
  gbp: Math.ceil(m.gbp - 1e-9),
});

export function calculateEstimate(input: EstimateInput): Estimate {
  const chosen = [
    input.appPlanId ? getPlan(input.appPlanId) : undefined,
    input.socialPlanId ? getPlan(input.socialPlanId) : undefined,
    input.websitePlanId ? { ...getPackage(input.websitePlanId), kind: "website", build: getPackage(input.websitePlanId).setup } : undefined,
  ].filter((p) => p !== undefined);

  const monthlyBeforeDiscount = chosen.reduce((sum, p) => add(sum, p.monthly), zero);
  const hasBundle = chosen.length >= 2;

  let monthly = hasBundle ? times(monthlyBeforeDiscount, 1 - BUNDLE_DISCOUNT) : monthlyBeforeDiscount;
  if (input.isFounding) monthly = times(monthly, 1 - FOUNDING_OFFER.monthlyDiscount);
  // Round once, in each currency, after all applicable discounts.
  if (input.isFounding) monthly = roundMoney(monthly);
  else if (hasBundle) monthly = roundUpMoney(monthly);

  const buildBeforeDiscount = chosen.reduce((sum, p) => add(sum, p.build), zero);
  const payNow = input.isFounding
    ? times(monthly, FOUNDING_OFFER.monthsUpFront)
    : hasBundle
      ? roundUpMoney(times(buildBeforeDiscount, 1 - BUNDLE_DISCOUNT))
      : buildBeforeDiscount;

  // Nothing is ever paid at this point: this is what it costs if they go ahead
  // after seeing their preview on the call.
  const payNowReason = input.isFounding
    ? `Your first ${FOUNDING_OFFER.monthsUpFront} months, with no build fee. Paid only after you have seen your preview and said yes.`
    : "Your one-off build fee, with your first month included. Paid only after you have seen your preview and said yes.";

  // Founding clients have paid monthsUpFront already; everyone else has month one
  // inside the build fee.
  const remainingMonths = input.isFounding ? 12 - FOUNDING_OFFER.monthsUpFront : 11;

  return {
    payNow,
    payNowReason,
    monthly,
    monthlyBeforeDiscount,
    monthlySaving: minus(monthlyBeforeDiscount, monthly),
    buildSaving: input.isFounding ? zero : minus(buildBeforeDiscount, payNow),
    hasBundle,
    firstYearTotal: add(payNow, times(monthly, remainingMonths)),
  };
}

/* ------------------------------------------------------------------ *
 * The queue
 *
 * `inProgress` comes from Airtable: everyone at Accepted, Preview ready,
 * Call done, Paid or Building.
 * ------------------------------------------------------------------ */

export function queueStatus(inProgress: number): {
  startsNow: boolean;
  place: number;
  message: string;
} {
  if (inProgress < CAPACITY.maxInProgress) {
    return { startsNow: true, place: 0, message: "We can start on your free preview straight away." };
  }
  const place = inProgress - CAPACITY.maxInProgress + 1;
  return {
    startsNow: false,
    place,
    message: `We are helping ${CAPACITY.maxInProgress} people right now, so you are number ${place} in line. We will email you the moment we start your free preview.`,
  };
}

/* ------------------------------------------------------------------ *
 * Terms, in plain words
 * ------------------------------------------------------------------ */

export const terms = {
  payment:
    "You pay nothing until you have seen your free preview and agreed. Your build fee, which includes your first month, is paid before we start building.",
  term: "No contract. Cancel any time and you will not be charged again.",
  founding: `Founding clients pay no build fee. Instead they pay their first ${FOUNDING_OFFER.monthsUpFront} months up front, then carry on month to month at a price that is ${Math.round(FOUNDING_OFFER.monthlyDiscount * 100)}% lower for as long as they stay.`,
  ownership:
    "Your domain, your content and your customer data are yours from day one. If you leave, we hand you a copy of everything.",
  leaving:
    "If you stop, your app stays online until the end of the month you have paid for, because it runs on our setup. Your social accounts are yours and always were.",
  guarantee:
    "If what we launch doesn't do what we agreed in writing, and we can't fix it within 14 days, we refund your build fee.",
  settleIn: "30-day settle-in after launch — unlimited small changes while you get used to it.",
  tax: "Prices exclude any applicable taxes.",
};

export const BUNDLE_LINE = "Take any two and we take 10% off your build fee and your monthly payment, for as long as you stay.";
export const WEBSITE_NOTE = "Websites include monthly changes and, from Climb up, automations.";
export const SOCIAL_PAYMENT_NOTE = "Your build fee includes your first month. Your monthly payment starts the month after.";
export const ROI_DEFAULT_RATE: Money = { usd: 30, gbp: 24 };
export const ESTIMATE_CURRENCY_RATE = 0.8;
