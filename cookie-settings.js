const notice = document.querySelector("#cookie-notice");
const trigger = document.querySelector(".cookie-trigger");
const actions = notice.querySelector(".cookie-actions");
const preferenceKey = "cm-cookie-preference-v2";
let preference;
let tagStarted = false;

try {
  preference = localStorage.getItem(preferenceKey);
} catch {
  // The current page remains usable when browser storage is unavailable.
}

function setNoticeVisible(visible) {
  notice.hidden = !visible;
  trigger.setAttribute("aria-expanded", String(visible));
}

function startGoogleTagManager() {
  if (tagStarted) return;
  tagStarted = true;
  const dataLayer = window.dataLayer ||= [];
  dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-P3NGM73L";
  document.head.append(script);
}

trigger.hidden = false;
setNoticeVisible(preference !== "essential" && preference !== "all");
if (preference === "all") startGoogleTagManager();

trigger.addEventListener("click", () => {
  setNoticeVisible(true);
  document.querySelector("#cookie-title").focus();
});

actions.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-cookie-preference]");
  if (!button) return;
  preference = button.dataset.cookiePreference;
  try {
    localStorage.setItem(preferenceKey, preference);
  } catch {
    // The notice can still be dismissed for the current page.
  }
  if (preference === "essential" && tagStarted) {
    // A fresh document stops tags already running on this page.
    window.location.reload();
    return;
  }
  if (preference === "all") startGoogleTagManager();
  setNoticeVisible(false);
  if (document.activeElement === button) {
    trigger.focus({ preventScroll: true });
    const bounds = trigger.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      document.querySelector("#inhalt").focus();
    }
  }
});
