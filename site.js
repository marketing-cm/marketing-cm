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

  const note = new Blob(
    [`Projektnotiz für CM Marketing\n\nThema: ${fields.get("thema")}\n\nZiel:\n${goal}\n`],
    { type: "text/plain;charset=utf-8" },
  );
  const url = URL.createObjectURL(note);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cm-marketing-projektnotiz.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = "Die Projektnotiz ist für den Download bereit.";
});
