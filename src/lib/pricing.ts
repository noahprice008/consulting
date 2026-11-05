/**
 * ELEVEX pricing — the ONE place prices live.
 *
 * Every page, the FAQ, the pricing table and the ROI calculator read from here.
 * Amounts are explicit per currency (no exchange-rate maths). UK visitors see
 * and are billed in GBP; everyone else in USD. Prices exclude any applicable taxes.
 */

export type Money = { usd: number; gbp: number };

export type PackageId = "launch" | "grow" | "scale";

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

/** Update by hand each month. Shown as "Now booking builds for {NEXT_AVAILABLE}". Only say it if it's true. */
export const NEXT_AVAILABLE = "December";

/**
 * Founding-client offer. Update `taken` by hand each time a founding client signs.
 * When taken reaches total, the offer disappears from the site automatically.
 */
export const FOUNDING_OFFER = {
  total: 5,
  taken: 0,
  setupDiscount: 0.5, // 50% off the one-off setup fee
  freeMonths: 1, // first month of the plan free
  ask: "a short testimonial and permission to feature your project as a case study",
  /** Last day of the offer (inclusive). The offer also closes early if all spots are taken. */
  endsOn: "2026-12-31",
  endsLabel: "31 December",
};

export const foundingSpotsLeft = () => Math.max(0, FOUNDING_OFFER.total - FOUNDING_OFFER.taken);
/** Whole days left, counting today. 0 once the end date has passed. */
export const foundingDaysLeft = (now: Date = new Date()) => {
  const end = new Date(`${FOUNDING_OFFER.endsOn}T23:59:59`);
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000));
};
export const foundingOfferActive = () => foundingSpotsLeft() > 0 && foundingDaysLeft() > 0;
/** Setup fee after the founding discount, rounded to a clean number. */
export const foundingSetup = (m: Money): Money => ({
  usd: Math.round((m.usd * (1 - FOUNDING_OFFER.setupDiscount)) / 5) * 5,
  gbp: Math.round((m.gbp * (1 - FOUNDING_OFFER.setupDiscount)) / 5) * 5,
});

export const packages: Package[] = [
  {
    id: "launch",
    name: "Launch",
    tagline: "A website that brings in enquiries",
    forWho: "You need a fast, professional website that makes people pick up the phone.",
    setup: { usd: 990, gbp: 790 },
    monthly: { usd: 149, gbp: 119 },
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
    name: "Grow",
    tagline: "Website + the automations that stop leads going cold",
    forWho: "You're busy, and enquiries slip through while you're working.",
    setup: { usd: 2490, gbp: 1990 },
    monthly: { usd: 349, gbp: 279 },
    popular: true,
    launchTime: "Live in 3–4 weeks",
    changeHours: 2,
    features: [
      "Everything in Launch, up to 10 pages",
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
    name: "Scale",
    tagline: "Everything, plus an AI assistant",
    forWho: "You want customers answered day and night and your tools working as one.",
    setup: { usd: 4900, gbp: 3900 },
    monthly: { usd: 690, gbp: 549 },
    from: true,
    launchTime: "Live in 4–6 weeks",
    changeHours: 4,
    features: [
      "Everything in Grow, up to 15 pages",
      "An AI assistant trained on your business",
      "Answers customers 24/7, hands hot leads to you",
      "Up to 6 automations",
      "Connects to tools like Xero, HubSpot or WhatsApp",
      "Priority same-day replies",
      "Up to 4 hours of changes every month",
    ],
  },
];

export const extras = {
  audit: {
    name: "Automation Audit",
    copy: "Not sure what to automate first? We map your week, find the time-wasters and hand you a clear, priced plan.",
    price: { usd: 490, gbp: 390 } as Money,
    note: "Credited in full if you go ahead with a build",
  },
  customApp: {
    name: "Custom App",
    copy: "Customer portals, staff tools, booking platforms — software shaped around how you work.",
    price: { usd: 7500, gbp: 5900 } as Money,
    note: "Monthly plan quoted with your build",
  },
};

export const terms = {
  payment: "50% of setup when you approve your free preview, 50% at launch.",
  term: "3-month minimum, then month to month with 30 days' notice.",
  ownership: "Your domain, content and customer data are yours from day one. The code is yours after 12 months — or buy it out any time.",
  guarantee:
    "If what we launch doesn't do what we agreed in writing, and we can't fix it within 14 days, we refund your setup fee.",
  settleIn: "30-day settle-in after launch — unlimited small changes while you get used to it.",
  tax: "Prices exclude any applicable taxes.",
};

export const getPackage = (id: PackageId) => packages.find((p) => p.id === id)!;
