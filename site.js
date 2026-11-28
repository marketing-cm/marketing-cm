const brief = document.querySelector("#brief");
const status = document.querySelector("#status");

brief.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(brief);
  const goal = fields.get("ziel").trim();

  if (!goal) {
    document.querySelector("#ziel").focus();
    status.textContent = "Bitte beschreibe kurz, was du erreichen möchtest.";
    return;
  }

  const recipient = event.submitter || brief.querySelector('button[type="submit"]');
  const subject = `Projektanfrage: ${fields.get("thema")}`;
  const body = `Hallo CM Marketing,\n\nich interessiere mich für folgendes Thema: ${fields.get("thema")}.\n\nMein Ziel:\n${goal}`;

  if (recipient.dataset.channel === "email") {
    window.location.href = `mailto:${recipient.value}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Sende den vorbereiteten Entwurf in deiner E-Mail-App ab.";
  } else {
    window.location.href = `https://wa.me/${recipient.value}?text=${encodeURIComponent(body)}`;
    status.textContent = "Sende die vorbereitete Nachricht in WhatsApp ab.";
  }
});
