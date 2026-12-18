const form = document.querySelector('#project-options');
const { booking, app, photos, seo, instagram, facebook } = form.elements;
const summary = document.querySelector('#selected-options');
const price = document.querySelector('#project-price');
const payment = document.querySelector('#payment-options');
const appPrice = document.querySelector('#app-price');
const email = document.querySelector('#selection-email');
const format = new Intl.NumberFormat('de-AT', { maximumFractionDigits: 0 });
const euros = (amount) => format.format(amount) + ' €';

function updateSelection() {
  const onsite = photos.value === 'onsite';
  instagram.disabled = !onsite;
  if (!onsite) instagram.checked = false;

  const options = [
    { selected: true, label: 'Website mit allen Zimmern und Ferienwohnungen', amount: 2880 },
    { selected: onsite, label: 'Fototermin inkl. Bildern und Anfahrt', amount: 660 },
    { selected: !onsite, label: 'Sie liefern die Zimmerfotos', amount: 0 },
    { selected: booking.checked, label: 'WORKLEX Direktbuchung · Einbindung', amount: 390 },
    { selected: app.checked, label: 'WORKLEX Web-App · separates Angebot', amount: 0 },
    { selected: seo.checked, label: 'Google-Grundpaket (SEO)', amount: 290 },
    { selected: instagram.checked, label: 'Instagram · Ersteinrichtung', amount: 880 },
    { selected: facebook.checked, label: 'Facebook · Einmalige Einrichtung', amount: 240 },
  ].filter((option) => option.selected);

  const lines = options.map(({ label, amount }) => amount ? label + ' · ' + euros(amount) : label);
  const total = options.reduce((sum, option) => sum + option.amount, 0);
  const deposit = Math.round(total / 2);
  const discountPrice = Math.round(total * 0.97);
  const paymentText = euros(deposit) + ' Anzahlung und ' + euros(total - deposit) +
    ' Restzahlung oder ' + euros(discountPrice) + ' bei Gesamtzahlung mit 3 % Skonto (jeweils netto).';

  summary.replaceChildren(...lines.map((line) => {
    const item = document.createElement('li');
    item.textContent = line;
    return item;
  }));
  price.textContent = euros(total) + ' netto';
  payment.textContent = paymentText;
  appPrice.hidden = !app.checked;

  const subject = 'Waldschlössl – Projektvorschlag';
  const body = [
    'Guten Tag,',
    '',
    'ich möchte folgende Auswahl für das Waldschlössl besprechen:',
    '',
    ...lines.map((line) => '- ' + line),
    '',
    'Zwischensumme der bezifferten Leistungen: ' + price.textContent,
    paymentText,
    '',
    'Freundliche Grüße',
  ].join('\n');
  email.href = 'mailto:info@marketing-cm.at?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(body);
}

form.addEventListener('change', (event) => {
  if (event.target === app && app.checked) booking.checked = true;
  if (event.target === booking && !booking.checked) app.checked = false;
  updateSelection();
});
form.addEventListener('reset', () => setTimeout(updateSelection, 0));
updateSelection();
