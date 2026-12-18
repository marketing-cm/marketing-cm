const form = document.querySelector('#project-options');
const { booking, app, photos } = form.elements;
const summary = document.querySelector('#selected-options');
const price = document.querySelector('#photo-price');
const email = document.querySelector('#selection-email');

function updateSelection() {
  const onsite = photos.value === 'onsite';
  const lines = [
    'Neue Website mit Zimmerübersicht und Kulturbereich',
    onsite ? 'Fototermin vor Ort inklusive Bildern und Anfahrt' : 'Sie liefern die Zimmerfotos',
  ];
  if (booking.checked) lines.push('WORKLEX Direktbuchung');
  if (app.checked) lines.push('WORKLEX Web-App für die Kalenderverwaltung');

  summary.replaceChildren(...lines.map((line) => {
    const item = document.createElement('li');
    item.textContent = line;
    return item;
  }));
  price.textContent = onsite ? '+660 € Fotoaufpreis' : '0 € Fotoaufpreis';

  const subject = 'Waldschlössl – Projektvorschlag';
  const body = [
    'Guten Tag,',
    '',
    'ich möchte folgende Auswahl für das Waldschlössl besprechen:',
    '',
    ...lines.map((line) => '- ' + line),
    '',
    price.textContent,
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
