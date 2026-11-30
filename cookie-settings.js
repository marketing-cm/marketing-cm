const notice = document.querySelector("#cookie-notice");
const trigger = document.querySelector(".cookie-trigger");
const confirm = document.querySelector("#accept-essential");
const preferenceKey = "cm-cookie-preference";
let acknowledged = false;

try {
  acknowledged = localStorage.getItem(preferenceKey) === "essential";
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

confirm.addEventListener("click", () => {
  try {
    localStorage.setItem(preferenceKey, "essential");
  } catch {
    // The notice can still be dismissed for the current page.
  }
  setNoticeVisible(false);
  if (document.activeElement === confirm) {
    trigger.focus({ preventScroll: true });
    const bounds = trigger.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      document.querySelector("#inhalt").focus();
    }
  }
});
