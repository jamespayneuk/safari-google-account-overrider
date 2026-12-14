// Runs at the very start of each matching page load (top frame only).
const PGD_PENDING = "pgd-pending-search";
const PGD_LAST = "pgd-last-redirect";

(async () => {
  let settings;
  try {
    settings = pgdMergeSettings(await browser.storage.local.get(["enabled", "email", "services"]));
  } catch (e) {
    return;
  }

  const here = new URL(location.href);

  // Step 2 of an address-bar search: we're on Google's homepage on the
  // personal account, so type the waiting search into Google's own box.
  if ((here.pathname === "/" || here.pathname === "/webhp") && here.searchParams.has("authuser")) {
    let pending = null;
    try {
      pending = JSON.parse(sessionStorage.getItem(PGD_PENDING) || "null");
      sessionStorage.removeItem(PGD_PENDING);
    } catch (e) {
      /* ignore */
    }
    if (pending && Date.now() - pending.at < 30000) {
      submitSearch(pending.params, here.searchParams.get("authuser"));
    }
    return;
  }

  const action = pgdDecide(location.href, document.referrer, settings);
  if (!action) return;

  // Loop guard: if we already did this exact thing in this tab in the last
  // 15 seconds and ended up back here, give up rather than loop forever.
  const key =
    action.kind === "redirect"
      ? action.url
      : action.homeUrl + "#" + new URLSearchParams(action.params).get("q");
  try {
    const last = JSON.parse(sessionStorage.getItem(PGD_LAST) || "null");
    if (last && last.key === key && Date.now() - last.at < 15000) return;
    sessionStorage.setItem(PGD_LAST, JSON.stringify({ key, at: Date.now() }));
  } catch (e) {
    /* sessionStorage unavailable: carry on */
  }

  if (action.kind === "search-via-home") {
    try {
      sessionStorage.setItem(PGD_PENDING, JSON.stringify({ params: action.params, at: Date.now() }));
    } catch (e) {
      return; // can't carry the search across, so leave the page alone
    }
    location.replace(action.homeUrl);
  } else {
    location.replace(action.url);
  }
})();

function submitSearch(params, authuser) {
  const query = (params.find(([k]) => k === "q") || [])[1];
  if (!query) return;
  const deadline = Date.now() + 8000;

  // Last resort if Google's page has changed and the search box can't be found.
  const fallback = () => {
    const s = new URL("/search", location.origin);
    for (const [k, v] of params) s.searchParams.append(k, v);
    s.searchParams.set("authuser", authuser);
    location.replace(s.toString());
  };

  const attempt = () => {
    const form = document.querySelector('form[action="/search"]');
    const box = form && form.querySelector('textarea[name="q"], input[name="q"]');
    if (!form || !box) {
      if (Date.now() < deadline) setTimeout(attempt, 100);
      else fallback();
      return;
    }

    box.value = query;
    box.dispatchEvent(new Event("input", { bubbles: true }));

    // Carry over extra parameters (e.g. an Images search), and make sure the
    // account number goes with the search.
    const extras = params.filter(([k]) => k !== "q");
    if (!extras.some(([k]) => k === "authuser")) extras.push(["authuser", authuser]);
    for (const [k, v] of extras) {
      if (form.querySelector(`[name="${CSS.escape(k)}"]`)) continue;
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = k;
      input.value = v;
      form.append(input);
    }

    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.submit();
  };

  // Wait for Google's own scripts so the search is sent exactly as if typed.
  const start = () => setTimeout(attempt, 200);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
