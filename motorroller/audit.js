const measures = [
  { title: "Abholung zu Hause als Kaufargument sichtbar machen", hours: 4, min: 3, max: 5, description: "Gerade beim Onlinekauf fragen sich viele: Wohin mit dem Roller, wenn etwas kaputtgeht? Deshalb soll direkt am Kaufbutton und auf den ausgewählten Anzeigen-Zielseiten klar stehen, dass der Service nach dem Kauf weitergeht und die Kundinnen und Kunden einen Ansprechpartner haben. Der Hinweis erklärt, wann eine Abholung zu Hause möglich ist und wie Werkstattprüfung, Kostenvoranschlag und Rücklieferung ablaufen.", evidence: "service-title" },
  {
    title: "Google Ads Zielseiten einrichten",
    hours: 3,
    description: "Überschrift, Angebot und Handlungsaufforderung jeder Zielseite greifen die Sprache der Google-Anzeige auf. Wer zum Beispiel auf „45-km/h-Roller mit fahrbereiter Lieferung“ klickt, findet direkt passende Modelle und dieselbe Lieferinformation wieder.",
    categories: ["25-km/h-Roller", "45-km/h-Roller", "125-ccm-Roller", "300-ccm-Roller", "E-Roller", "Motorräder", "Drei- und Vierradroller", "Kabinenroller", "Quad / ATV", "E-Tretroller", "E-Bikes", "Aktuelle Aktion(en)"],
  },
  { title: "Mobile Fahrzeugauswahl vereinfachen", hours: 3, min: 3, max: 3, description: "Relevante Filter als Schnellwahl anbieten und Produktkarten einheitlich aufbauen. Preis, Verfügbarkeit und Fahrzeugdetails sollen beim Vergleich leicht erfassbar sein.", evidence: "modelle" },
  { title: "Kaufentscheidung auf der Produktseite erleichtern", required: true, hours: 6, min: 5, max: 7, description: "Lieferzeit, Lieferumfang und Finanzierung am Kaufbereich verständlich zusammenfassen. Beratung als Alternative für Interessenten mit Rückfragen anbieten.", evidence: "service" },
  { title: "Mobile Ladezeit messen und verbessern", hours: 6, min: 5, max: 7, description: "Start-, Kategorie- und Produktseite mobil messen. Je nach Befund den ersten sichtbaren Banner priorisieren, weitere Bilder verzögert laden und Bildgrößen optimieren. Vorher und nachher vergleichen.", evidence: "aktion" },
  { title: "Google Ads Kampagne neu anlegen oder bearbeiten", required: true, hours: 6, min: 6, max: 6, description: "Die Kampagne nach Fahrzeugkategorien strukturieren. Anzeigen und Suchbegriffe auf die passenden Produktseiten abstimmen und jede Anzeige mit der Seite verknüpfen, auf der das beworbene Fahrzeug oder Angebot direkt zu finden ist." },
  { title: "Marktanalyse für Suchbegriffe und gefragte Modelle", required: true, hours: 2, min: 2, max: 2, description: "Relevante Google-Suchbegriffe je Fahrzeugkategorie nach Nachfrage und Kaufabsicht vergleichen. Mit vorhandenen Verkaufsdaten abgleichen, welche Modelle sich am besten verkaufen. Daraus ableiten, welche Suchbegriffe und Fahrzeuge in den Anzeigen Vorrang bekommen." },
  { title: "Startklar machen und Ergebnisse auswerten", required: true, hours: 3, min: 3, max: 4, description: "Die ausgewählten Änderungen mobil prüfen. Für den ersten Vergleich Käufe, Kaufwert, Kosten pro Kauf und Beratungsanfragen festhalten. Den Auswertungszeitpunkt nach Datenmenge planen." },
  { title: "Bestehendes Design und Bilder modernisieren", hours: 12, min: 12, max: 12, optional: true, description: "Das bestehende Shopdesign mit frischer Typografie, mehr Freiraum und einheitlicher Bildsprache weiterentwickeln. Vorhandene Bilder für die zentralen Anzeigen-Zielseiten und das Produktseiten-Template aufbereiten. Logo und Wiedererkennung bleiben erhalten." },
  { title: "Beratungsquiz mit persönlichen Fahrzeugempfehlungen entwickeln", hours: 16, min: 16, max: 16, optional: true, description: "Wir möchten die Beratungsqualität eures renommierten Familienunternehmens auf die Website übertragen, damit sich eure Kundinnen und Kunden online genauso gut aufgehoben fühlen wie bei euch vor Ort. Dafür entwickeln wir ein geführtes Quiz mit persönlichen Fahrzeugempfehlungen. Antworten mit vorhandenen Shopdaten wie Fahrzeugtyp, Geschwindigkeit, Farbe, Preis und Verfügbarkeit abgleichen. Kalkuliert für eine erste Version mit nutzbaren Produktmerkmalen im bestehenden Shop.", evidence: "beratung" },
];

const list = document.querySelector("#measures");
const email = document.querySelector("#email");
const hoursTotal = document.querySelector("#hours");
const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

const minimumPages = 2;
const categoryCheckboxes = [];
const checkboxes = measures.map((measure, index) => {
  const row = document.createElement("div");
  row.className = "measure";
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = Boolean(measure.required);
  input.disabled = Boolean(measure.required);
  input.setAttribute("aria-describedby", `measure-${index}`);
  const heading = document.createElement("span");
  heading.className = "measure-heading";
  const title = document.createElement("strong");
  title.textContent = measure.title;
  if (measure.required || measure.optional) {
    const badge = document.createElement("span");
    badge.className = "option-badge";
    badge.textContent = measure.required ? "Pflicht" : "Optional · empfohlen";
    title.append(badge);
  }
  heading.append(title);
  if (hoursTotal) {
    const time = document.createElement("span");
    time.className = "time";
    time.textContent = measure.categories ? `${measure.hours} Std. pro Seite` : `${measure.hours} Std.`;
    heading.append(time);
  }
  const description = document.createElement("p");
  description.id = `measure-${index}`;
  description.textContent = measure.description;
  if (measure.categories) {
    const group = document.createElement("fieldset");
    group.className = "category-options";
    const legend = document.createElement("legend");
    legend.textContent = "Wählt mindestens zwei Kategorien oder Aktionen";
    group.append(legend);
    for (const category of measure.categories) {
      const option = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.addEventListener("change", update);
      const caption = document.createElement("span");
      caption.textContent = category;
      option.append(checkbox, caption);
      group.append(option);
      categoryCheckboxes.push({ category, checkbox });
    }
    const promotion = document.createElement("p");
    const discount = hoursTotal ? "100 € Rabatt" : "einen Rabatt";
    promotion.textContent = `Für aktuelle Aktionen kann eine eigene Google-Anzeige mit passender Aktionsseite eingerichtet werden. Beispiel: Die Anzeige kündigt ${discount} auf ausgewählte Modelle an und verlinkt direkt zur Übersicht der teilnehmenden Fahrzeuge. Für jede weitere Aktion lässt sich derselbe Aufbau mit dem neuen Angebot wiederverwenden.`;
    row.append(heading, description, group, promotion);
    list.append(row);
    return null;
  }
  label.append(input, heading);
  row.append(label, description);
  if (measure.evidence) {
    const link = document.createElement("a");
    link.href = `#${measure.evidence}`;
    link.textContent = measure.evidence === "beratung" ? "Ablauf des Beratungsquiz ansehen" : "Shop-Ausschnitt ansehen";
    row.append(link);
  }
  input.addEventListener("change", update);
  list.append(row);
  return input;
});

function update() {
  const categories = categoryCheckboxes.filter(({ checkbox }) => checkbox.checked).map(({ category }) => category);
  const selected = measures.flatMap((measure, index) => {
    if (!measure.categories) return measure.required || checkboxes[index].checked ? [measure] : [];
    if (!categories.length) return [];
    const hours = measure.hours * categories.length;
    return [{ ...measure, hours, min: hours, max: hours, categories }];
  });
  const sum = (field) => selected.reduce((total, item) => total + item[field], 0);
  const hours = sum("hours");
  const range = `${sum("min")}–${sum("max")} Std.`;
  const price = `${euro.format(hours * 80)} netto`;
  if (hoursTotal) {
    hoursTotal.textContent = `${hours} Std.`;
    document.querySelector("#range").textContent = hours ? `Planungsspanne ${range}` : "Keine Maßnahmen ausgewählt";
    document.querySelector("#cost").textContent = price;
  }
  document.querySelector("#count").textContent = `${selected.length} von ${measures.length} Maßnahmen ausgewählt`;
  const missingPages = Math.max(0, minimumPages - categories.length);
  const hint = document.querySelector("#required-pages");
  hint.hidden = missingPages === 0;
  hint.textContent = missingPages === 1 ? "Wählt noch eine Zielseite, um eure Auswahl zu besprechen." : "Wählt mindestens zwei Zielseiten, um eure Auswahl zu besprechen.";
  email.hidden = missingPages > 0;
  if (missingPages) {
    email.removeAttribute("href");
    return;
  }
  const excluded = measures.filter(({ title }) => !selected.some((measure) => measure.title === title));
  const body = [
    "Hallo CM Marketing,",
    "",
    "wir möchten diese Maßnahmen für Motorroller.de besprechen:",
    ...selected.map(({ title, hours, categories }) => `- ${title}${categories ? ": " + categories.join(", ") : ""}${hoursTotal ? ` (${hours} Std.)` : ""}`),
    ...(hoursTotal ? ["", `Geschätzt: ${hours} Std. (${range}), ${price} (Reverse Charge nach § 13b Abs. 1 und 5 UStG: Rechnung ohne Umsatzsteuerausweis bei erfüllten Voraussetzungen).`] : []),
    ...(excluded.length ? ["", "Abgewählt:", ...excluded.map(({ title }) => `- ${title}`)] : []),
  ].join("\r\n");
  email.href = `mailto:info@marketing-cm.at?subject=${encodeURIComponent("Motorroller.de – Website-Optimierung")}&body=${encodeURIComponent(body)}`;
}

document.querySelector("#reset").addEventListener("click", () => {
  checkboxes.forEach((checkbox, index) => { if (checkbox) checkbox.checked = Boolean(measures[index].required); });
  categoryCheckboxes.forEach(({ checkbox }) => { checkbox.checked = false; });
  update();
});
update();
