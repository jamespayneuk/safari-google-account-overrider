// Runs at the very start of each matching page load (top frame only).
(async () => {
  let settings;
  try {
    settings = pgdMergeSettings(await browser.storage.local.get(["enabled", "email", "services"]));
  } catch (e) {
    return;
  }

  const target = pgdDecideRedirect(location.href, document.referrer, settings);
  if (!target) return;

  // Loop guard: if we already sent this tab to the same address in the last
  // 15 seconds and Google bounced it back, give up rather than reload forever.
  const KEY = "pgd-last-redirect";
  try {
    const last = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (last && last.target === target && Date.now() - last.at < 15000) return;
    sessionStorage.setItem(KEY, JSON.stringify({ target, at: Date.now() }));
  } catch (e) {
    /* sessionStorage unavailable: carry on */
  }

  location.replace(target);
})();
