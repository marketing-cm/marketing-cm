const notice = document.querySelector("#cookie-notice");
const trigger = document.querySelector(".cookie-trigger");
const actions = notice.querySelector(".cookie-actions");
const preferenceKey = "cm-cookie-preference";
let acknowledged = false;

try {
  const saved = localStorage.getItem(preferenceKey);
  acknowledged = saved === "essential" || saved === "all";
} catch {
  // The current page remains usable when browser storage is unavailable.
}

function setNoticeVisible(visible) {
  notice.hidden = !visible;
  trigger.setAttribute("aria-expanded", String(visible));
}

trigger.hidden = false;
setNoticeVisible(!acknowledged);

trigger.addEventListener("click", () => {
  setNoticeVisible(true);
  document.querySelector("#cookie-title").focus();
});

actions.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-cookie-preference]");
  if (!button) return;
  try {
    localStorage.setItem(preferenceKey, button.dataset.cookiePreference);
  } catch {
    // The notice can still be dismissed for the current page.
  }
  setNoticeVisible(false);
  if (document.activeElement === button) {
    trigger.focus({ preventScroll: true });
    const bounds = trigger.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      document.querySelector("#inhalt").focus();
    }
  }
});
