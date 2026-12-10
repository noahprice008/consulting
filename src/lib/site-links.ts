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
