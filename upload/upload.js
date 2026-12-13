const token = location.hash.slice(1);
const form = document.querySelector("form");
const status = document.querySelector("#status");
const button = form.querySelector("button");
const earlyStartText = "Ich verlange ausdrücklich, dass CM Marketing vor Ablauf der 14-tägigen Rücktrittsfrist mit den vereinbarten Arbeiten beginnt. Ich bestätige, dass ich bei vollständiger Erbringung der vereinbarten Dienstleistung mein Rücktrittsrecht verliere.";
document.querySelector("#early-start-text").textContent = earlyStartText;

if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) {
  form.hidden = false;
} else {
  status.textContent = "Öffne bitte den persönlichen Upload-Link aus deiner E-Mail.";
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(form);
  const files = [...form.elements.files.files];
  if (!files.length && !form.elements.notes.value.trim()) {
    status.textContent = "Bitte wähle eine Datei oder trage zusätzliche Angaben ein.";
    return;
  }
  if (files.length > 10 || files.reduce((total, file) => total + file.size, 0) > 3_800_000) {
    status.textContent = "Bitte wähle höchstens 10 Dateien mit insgesamt 3,8 MB pro Sendung.";
    return;
  }
  button.disabled = true;
  status.textContent = "Deine Unterlagen werden hochgeladen …";
  try {
    const response = await fetch("/api/project-upload", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: data,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.received) throw new Error(result.error || "Der Upload ist fehlgeschlagen.");
    status.textContent = "Danke, deine Unterlagen sind eingegangen.";
    form.reset();
    form.hidden = true;
  } catch (error) {
    status.textContent = error.message || "Bitte versuche es erneut.";
  } finally {
    button.disabled = false;
  }
});
