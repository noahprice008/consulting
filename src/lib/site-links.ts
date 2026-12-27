/**
 * Links from the consultation site back to the main ELEVEX site.
 * Every link carries the same tracking tags as the apps site (utm_source = the site it was clicked on).
 */
export const MAIN_SITE = "https://elevex.digital";
export const APPS_SITE = "https://apps.elevex.digital";

export function mainLink(path = "/", campaign = "menu", hash = ""): string {
  return `${MAIN_SITE}${path}?utm_source=consult&utm_medium=site&utm_campaign=${campaign}${hash}`;
}

export function appsLink(campaign = "menu"): string {
  return `${APPS_SITE}/?utm_source=consult&utm_medium=site&utm_campaign=${campaign}`;
}

type SiteLink = [label: string, href: string];
const tagged = (site: string, campaign: string) => `${site}/?utm_source=consult&utm_medium=site&utm_campaign=${campaign}`;

/** The shared directory: the same lists as the menu and footer of elevex.digital. */
export const DIVISIONS = (campaign: string): SiteLink[] => [
  ["Office Builders", tagged("https://myoffice.elevex.digital", campaign)],
  ["Digital Solutions", mainLink("/solutions", campaign)],
  ["Consulting", "/"],
  ["Products", mainLink("/", campaign, "#products")],
];
export const SOLUTIONS = (campaign: string): SiteLink[] => [
  ["How It Works", mainLink("/how-it-works", campaign)],
  ["App Development", mainLink("/app-development", campaign)],
  ["Website Design", mainLink("/website-design", campaign)],
  ["AI Automation", mainLink("/ai-automation", campaign)],
  ["Automation Blueprints", mainLink("/blueprints", campaign)],
];
export const PRODUCTS = (campaign: string): SiteLink[] => [
  ["SpaFlow", tagged("https://spa.elevex.digital", campaign)],
  ["Travel Safety Watch", tagged("https://travelsafetywatch.com", campaign)],
  ["TravelPlay", tagged("https://travelplay.fun", campaign)],
  ["Daywall", tagged("https://daywall.elevex.digital", campaign)],
  ["MyWall", tagged("https://mywall.elevex.digital", campaign)],
  ["My Ikigai Map", tagged("https://ikigai.elevex.digital", campaign)],
  ["All free apps", appsLink(campaign)],
];
export const AUDIENCES = (campaign: string): SiteLink[] => [
  ["Tradesmen & Contractors", mainLink("/for/tradesmen", campaign)],
  ["Consultants & Professional Services", mainLink("/for/consultants", campaign)],
  ["Security & Facilities Firms", mainLink("/for/security", campaign)],
  ["Wellness Studios & Clinics", mainLink("/for/wellness", campaign)],
  ["Property Managers & Realtors", mainLink("/for/property-managers", campaign)],
];
