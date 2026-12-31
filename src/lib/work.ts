/**
 * ELEVEX portfolio — the ONE place projects live. Order here = order on the site.
 * Shown on the home page ("Our work") and on /work.
 * Screenshots live in /public/work. Leave `image` empty to show the illustrated mock.
 */
export type Project = {
  id: string;
  name: string;
  /** What kind of system it is — written for buyers, not engineers. */
  kind: string;
  status: "live" | "demo" | "soon";
  url?: string;
  /** Deep link into an interactive demo, if there is one. */
  demoUrl?: string;
  /** The app's own icon, square. Lives in /public/work/icons. */
  icon?: string;
  image?: string;
  /** "desktop" screenshots are wide; "phone" screenshots are tall. */
  imageShape?: "desktop" | "phone";
  /** Tall 9:16 promo slides, shown as an auto-playing slideshow. */
  slides?: { src: string; alt: string }[];
  summary: string;
  /** Plain-language features a client could have too. */
  features: string[];
  /** Which ELEVEX clients this is relevant for. */
  goodFor: string;
  accent: string;
  /** Which group the project sits in on the showcase. */
  group: "live" | "demo" | "free" | "next";
  /**
   * App store status. "soon" shows a "Coming soon" sticker; switch to "live" and add the
   * store link when the app is published (then the official store badges can be used).
   */
  stores?: {
    google: "soon" | "live";
    apple: "soon" | "live";
    googleUrl?: string;
    appleUrl?: string;
  };
};

export const projects: Project[] = [
  {
    id: "travel-safety-watch",
    icon: "/work/icons/travel-safety-watch.webp?v=2",
    name: "Travel Safety Watch",
    kind: "Live app · built and run by ELEVEX",
    status: "live",
    url: "https://travelsafetywatch.com",
    slides: [
      { src: "/work/screens/tsw-1.webp?v=2", alt: "Travel Safety Watch home screen with places to watch and one search box" },
      { src: "/work/screens/tsw-2.webp?v=2", alt: "Travel Safety Watch live world map with day and night" },
      { src: "/work/screens/tsw-3.webp?v=2", alt: "Travel Safety Watch page for Japan with official travel advice" },
    ],
    summary:
      "Travel informed. Weather warnings, official travel advice and local news for destinations worldwide — local-language reports translated and turned into calm, clear alerts for each trip.",
    features: [
      "Covers the whole world",
      "Local news translated automatically",
      "Trip-based push alerts",
    ],
    goodFor: "Proof we can reuse a proven system for a new market in weeks, not months.",
    accent: "#14b8a6",
    group: "live",
    stores: { google: "soon", apple: "soon" },
  },
  {
    id: "magen-alert",
    icon: "/work/icons/magen-alert.webp?v=2",
    name: "Magen Alert",
    kind: "Live data platform · 24/7 automation",
    status: "live",
    url: "https://magenalert.com",
    slides: [
      { src: "/work/screens/magen-1.webp?v=2", alt: "Magen Alert home screen with the watchlist and location search" },
      { src: "/work/screens/magen-2.webp?v=2", alt: "Magen Alert live world map with day and night" },
      { src: "/work/screens/magen-3.webp?v=2", alt: "Magen Alert page for London with its current level and the last 7 days" },
    ],
    summary:
      "Real-time safety alerts for Jewish communities worldwide. It gathers reports from official sources and the news around the clock, checks them with AI, publishes them automatically and sends push alerts to people nearby.",
    features: [
      "Runs 24/7 with no manual work",
      "AI reviews and sorts every report",
      "Push alerts to phones, by location",
      "Live world map",
      "English and Hebrew",
    ],
    goodFor:
      "Any business that needs information collected, checked and sent to the right people automatically.",
    accent: "#2f6fe4",
    group: "live",
    stores: { google: "soon", apple: "soon" },
  },
  {
    id: "scenzy",
    icon: "/work/icons/scenzy.webp",
    name: "Scenzy",
    kind: "Social app for a client · early version",
    status: "live",
    url: "https://getscenzy.com",
    image: "/work/scenzy.webp",
    imageShape: "phone",
    slides: [
      { src: "/work/screens/scenzy-1.webp", alt: "Scenzy live map with scenes and people open to meet" },
      { src: "/work/screens/scenzy-2.webp", alt: "A Scenzy scene card with Still on and Gone buttons" },
      { src: "/work/screens/scenzy-3.webp", alt: "An open-to-meet card with signals to send" },
      { src: "/work/screens/scenzy-4.webp", alt: "Adding a scene in a few taps" },
      { src: "/work/screens/scenzy-5.webp", alt: "Who is near you, newest scenes first" },
    ],
    summary:
      "See where it's happening. A map-based app for singles and travellers: report a scene, confirm it's still there, and see what's happening nearby. Built for a client by ELEVEX.",
    features: [
      "Live map with real-time reports",
      "Quick sign-up with avatars",
      "Confirm or clear a scene in one tap",
      "Works worldwide from day one",
    ],
    goodFor:
      "Shows how we turn a proven system into a new product for a new market, for a client's brand.",
    accent: "#c6ff3d",
    group: "live",
    stores: { google: "soon", apple: "soon" },
  },
  {
    id: "mywall",
    icon: "/work/icons/mywall.webp",
    name: "MyWall",
    kind: "Mobile web app · early version",
    status: "live",
    url: "https://mywall.elevex.digital",
    image: "/work/mywall.webp",
    imageShape: "phone",
    slides: [
      { src: "/work/screens/mywall-1.webp", alt: "MyWall with a shopping list posted to the wall" },
      { src: "/work/screens/mywall-2.webp", alt: "A weekend to-do list on the wall" },
      { src: "/work/screens/mywall-3.webp", alt: "MyWall composer with an empty wall ready for a first post" },
      { src: "/work/screens/mywall-4.webp", alt: "MyWall welcome screen for new users" },
    ],
    summary:
      "A private social wall. Share moments, plans and daily wins on a feed that is yours alone, with light and dark themes. Everything stays on the device.",
    features: [
      "Installs like an app",
      "Light and dark themes",
      "Private by design",
      "Simple enough to use in seconds",
    ],
    goodFor: "Shows the clean, app-like experience we build: fast, simple and made for phones.",
    accent: "#a78bfa",
    group: "free",
    stores: { google: "soon", apple: "soon" },
  },
  {
    id: "abc-security",
    icon: "/work/icons/abc-security.webp",
    name: "ABC Security",
    kind: "Complete business platform · live demo",
    status: "demo",
    url: "https://abcsecurity.elevex.digital",
    demoUrl: "https://abcsecurity.elevex.digital/demo",
    image: "/work/abc-security.webp",
    imageShape: "desktop",
    summary:
      "A full system for a company that sends engineers out to customers. The website wins the enquiry, an AI assistant answers questions 24/7, and every lead flows straight into dashboards for the office, the engineers and the customers.",
    features: [
      "Website with a quote form that books site visits",
      "AI chat assistant that answers customers day and night",
      "Office dashboard: jobs, engineers, stock and new leads",
      "Engineer app: today's jobs, progress and materials used",
      "Customer portal: book a visit, track every request",
      "Automatic lead logging and follow-up",
    ],
    goodFor:
      "Security and alarm installers, trades, maintenance and cleaning companies — any business with jobs, staff in the field and customers to keep updated.",
    accent: "#c9973f",
    group: "demo",
  },
  {
    id: "wellness",
    icon: "/work/icons/wellness.webp",
    name: "Abc Spa",
    kind: "Booking platform for wellness · live demo",
    status: "demo",
    url: "https://abcspa.elevex.digital",
    demoUrl: "https://abcspa.elevex.digital/#platform",
    image: "/work/abc-spa.webp",
    imageShape: "desktop",
    slides: [
      { src: "/work/screens/abc-spa-1.webp", alt: "Abc Spa home page with treatments and online booking" },
      {
        src: "/work/screens/abc-spa-2.webp",
        alt: "Guest booking a treatment in the Abc Spa customer portal",
      },
      { src: "/work/screens/abc-spa-3.webp", alt: "Abc Spa operations dashboard for the owner" },
    ],
    summary:
      "A calm, luxury website for a spa, with the whole business running behind it. Guests book online in a minute, therapists manage their own hours, the owner sees everything in one dashboard, and an AI concierge answers questions in five languages.",
    features: [
      "Online booking: treatment, therapist and a free hour",
      "Customer portal to view and cancel appointments",
      "Therapist portal: weekly hours, schedule and earnings",
      "Owner dashboard: bookings, revenue, menu and team",
      "AI concierge chat, day and night",
      "English, Hebrew, Arabic, Russian and French",
    ],
    goodFor: "Spas, salons, beauty and wellness clinics, massage and yoga studios.",
    accent: "#5f7a5a",
    group: "demo",
  },
  {
    id: "travelplay",
    icon: "/work/icons/travelplay.webp",
    name: "TravelPlay",
    kind: "Offline games app",
    status: "live",
    url: "https://travelplay.fun",
    slides: [
      { src: "/work/screens/travelplay-1.webp", alt: "TravelPlay home screen with the daily puzzle and trip mode" },
      { src: "/work/screens/travelplay-2.webp", alt: "TravelPlay games list with Daily Grid and Mystery Word" },
      { src: "/work/screens/travelplay-3.webp", alt: "FreeCell, a TravelPlay solitaire game" },
    ],
    summary:
      "Original puzzle games for flights, trains and layovers. Everything works offline once installed, there's a new puzzle every day, and progress, streaks and passport stamps stay on the phone. No sign-up, no ads.",
    features: [
      "Works fully offline",
      "Installs like an app",
      "Daily puzzles and streaks",
      "Nothing leaves the device",
    ],
    goodFor:
      "Shows how we build engaging, app-like products fast — and use one product to promote another.",
    accent: "#F5B544",
    group: "free",
    stores: { google: "soon", apple: "soon" },
  },
  {
    id: "daywall",
    icon: "/work/icons/daywall.webp",
    name: "Daywall",
    kind: "Mobile web app",
    status: "live",
    url: "https://daywall.elevex.digital",
    image: "/work/daywall.webp",
    imageShape: "phone",
    slides: [
      {
        src: "/work/screens/daywall-1.webp",
        alt: "Daywall cashflow tracker with income and outgoings",
      },
      { src: "/work/screens/daywall-2.webp", alt: "The Daywall weekly schedule" },
      { src: "/work/screens/daywall-3.webp", alt: "Daywall work and earnings tracker" },
    ],
    summary:
      "A private wall for life, work and money. Post thoughts and photos, log shifts and earnings, track spending and share any post as a beautiful image card.",
    features: [
      "Installs like an app",
      "Shift and earnings tracker",
      "Share posts as images",
      "20 languages",
    ],
    goodFor: "Shows the app-like experience we build: fast, simple and made for phones.",
    accent: "#2a8fa3",
    group: "free",
  },
  {
    id: "ikigai",
    icon: "/work/icons/ikigai.webp",
    name: "My Ikigai Map",
    kind: "Interactive tool",
    status: "live",
    url: "https://ikigai.elevex.digital",
    image: "/work/ikigai.webp",
    imageShape: "phone",
    slides: [
      { src: "/work/screens/ikigai-1.webp", alt: "My Ikigai Map start screen" },
      { src: "/work/screens/ikigai-2.webp", alt: "The interactive Ikigai map" },
      { src: "/work/screens/ikigai-3.webp", alt: "Ikigai guide with the four circles explained" },
    ],
    summary:
      "A guided, interactive map based on Ikigai, the Japanese idea of a reason for being. Answer four questions, rate them with stars and get a clear result you can share.",
    features: [
      "Live interactive diagram",
      "Guided steps for non-tech users",
      "Shareable result image",
    ],
    goodFor:
      "Shows how we turn a complex idea into something anyone can use in minutes — great for quizzes, calculators and lead magnets.",
    accent: "#c9534f",
    group: "free",
  },
  {
    id: "coming-next",
    name: "What's next",
    kind: "Watch this space",
    status: "soon",
    summary:
      "We're building new products right now. Every one starts as a tool we'd want ourselves, then becomes something we can build for clients.",
    features: [
      "New apps in the works",
      "Built with the same tools we use for clients",
      "Follow along, or be the first to try them",
    ],
    goodFor: "Anyone curious about what we're building next.",
    accent: "#3b82f6",
    group: "next",
  },
];
