// Shared by the content script and the settings page.
// Defines which Google services the extension can redirect, and the redirect logic.

const PGD_SERVICES = [
  {
    id: "search",
    name: "Google Search",
    description: "google.com and searches from the Safari address bar",
    defaultOn: true,
    // Search is always forced to the personal account, even when you search
    // again from Google's own search box.
    always: true,
    matches: (u) =>
      isGoogleHost(u.hostname) && ["/", "/search", "/webhp"].includes(u.pathname),
  },
  {
    id: "gmail",
    name: "Gmail",
    description: "mail.google.com",
    defaultOn: true,
    matches: (u) => u.hostname === "mail.google.com",
  },
  {
    id: "drive",
    name: "Google Drive",
    description: "drive.google.com",
    defaultOn: true,
    matches: (u) => u.hostname === "drive.google.com",
  },
  {
    id: "docs",
    name: "Docs, Sheets & Slides",
    description: "docs.google.com",
    defaultOn: true,
    matches: (u) => u.hostname === "docs.google.com",
  },
  {
    id: "calendar",
    name: "Google Calendar",
    description: "calendar.google.com",
    defaultOn: true,
    matches: (u) => u.hostname === "calendar.google.com",
  },
  {
    id: "maps",
    name: "Google Maps",
    description: "google.com/maps",
    defaultOn: true,
    matches: (u) => isGoogleHost(u.hostname) && u.pathname.startsWith("/maps"),
  },
  {
    id: "photos",
    name: "Google Photos",
    description: "photos.google.com",
    defaultOn: true,
    matches: (u) => u.hostname === "photos.google.com",
  },
  {
    id: "youtube",
    name: "YouTube",
    description: "Experimental: YouTube doesn't always honour this",
    defaultOn: false,
    matches: (u) => u.hostname === "www.youtube.com",
  },
];

function isGoogleHost(hostname) {
  return /^www\.google\.(com|co\.uk)$/.test(hostname);
}

function isGoogleOwned(hostname) {
  return (
    hostname === "google.com" ||
    hostname.endsWith(".google.com") ||
    hostname === "google.co.uk" ||
    hostname.endsWith(".google.co.uk") ||
    hostname.endsWith("youtube.com")
  );
}

function pgdDefaultSettings() {
  const services = {};
  for (const s of PGD_SERVICES) services[s.id] = s.defaultOn;
  return { enabled: true, email: "", services };
}

function pgdMergeSettings(stored) {
  const d = pgdDefaultSettings();
  stored = stored || {};
  return {
    enabled: stored.enabled !== undefined ? !!stored.enabled : d.enabled,
    email: typeof stored.email === "string" ? stored.email.trim() : d.email,
    services: Object.assign({}, d.services, stored.services || {}),
  };
}

/**
 * Decide whether a page should be reloaded on the personal account.
 * Returns the new URL as a string, or null to leave the page alone.
 *
 * Rules:
 *  - Do nothing if the extension is off, no email is set, or the service is toggled off.
 *  - Do nothing if the URL already chooses an account (?authuser=... or /u/1/, /u/2/ ...).
 *  - Except for Search, only redirect when you arrive from outside Google
 *    (address bar, bookmark, another site). Moving around inside Google is left
 *    alone, so you can still switch to your work account deliberately.
 */
function pgdDecideRedirect(href, referrer, settings) {
  if (!settings || !settings.enabled || !settings.email) return null;

  let u;
  try {
    u = new URL(href);
  } catch (e) {
    return null;
  }

  const service = PGD_SERVICES.find((s) => s.matches(u));
  if (!service || !settings.services[service.id]) return null;

  if (u.searchParams.has("authuser")) return null;

  const userSegment = u.pathname.match(/\/u\/(\d+)(?=\/|$)/);
  if (userSegment && userSegment[1] !== "0") return null;

  if (!service.always && referrer) {
    try {
      if (isGoogleOwned(new URL(referrer).hostname)) return null;
    } catch (e) {
      /* unreadable referrer: treat as external */
    }
  }

  // /u/0/ is just Google's "default account" slot: strip it so authuser takes effect.
  u.pathname = u.pathname.replace(/\/u\/0(?=\/|$)/, "") || "/";
  u.searchParams.set("authuser", settings.email);
  return u.toString();
}

if (typeof module !== "undefined") {
  module.exports = { PGD_SERVICES, pgdDefaultSettings, pgdMergeSettings, pgdDecideRedirect };
}
