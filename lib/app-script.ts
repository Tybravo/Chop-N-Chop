/**
 * Runs before anything else on the page, because browsers offer the installation only once and possibly before React
 * has started. Browsers don't offer it to people who have the app.
 */
export const APP_SCRIPT = `
  addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    var link = document.querySelector('link[rel="manifest"]');
    window.installPrompt = { event: event, manifest: link ? link.getAttribute("href") : "" };
    dispatchEvent(new Event("installchange"));
  });
  addEventListener("appinstalled", function () {
    window.installPrompt = undefined;
    dispatchEvent(new Event("installchange"));
  });
  // iPhones ignore the page's own "don't zoom" setting
  if (navigator.standalone === true) ["gesturestart", "gesturechange"].forEach(function (name) {
    document.addEventListener(name, function (event) { event.preventDefault(); }, { passive: false });
  });
  if ("serviceWorker" in navigator) addEventListener("load", function () {
    navigator.serviceWorker.register("/sw.js").catch(function () {});
  });
`;
