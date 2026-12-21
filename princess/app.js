const examples = {
  helg: {
    text: 'Se över passen inför helgen och stäm av tillgänglighet och ledighet innan schemat läggs.',
    nassjo: 'Helgens cafépass',
    eksjo: 'Helgens bemanning'
  },
  sasong: {
    text: 'Planera i god tid inför säsongens tårtor och catering. Stäm av bemanningen när förbeställningarna blir kända.',
    nassjo: 'Säsongens beställningar',
    eksjo: 'Extra pass vid behov'
  },
  team: {
    text: 'Dela viktig information med berörda grupper, till exempel inför en större cateringbeställning.',
    nassjo: 'Information till caféteamet',
    eksjo: 'Information till berört team'
  }
};
document.querySelectorAll('.choice').forEach(button => {
  button.addEventListener('click', () => {
    const item = examples[button.dataset.example];
    document.querySelectorAll('.choice').forEach(choice => {
      const selected = choice === button;
      choice.classList.toggle('active', selected);
      choice.setAttribute('aria-pressed', String(selected));
    });
    document.getElementById('example-text').textContent = item.text;
    document.getElementById('nassjo').textContent = item.nassjo;
    document.getElementById('eksjo').textContent = item.eksjo;
  });
});
document.getElementById('contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = 'Personlig genomgång av WORKLEX för Princess Konditori';
  const body = 'Hej,\n\nVi vill gärna boka en personlig genomgång och få ett prisförslag för Princess Konditori.\n\nNamn: ' + data.get('name') + '\nE-post: ' + data.get('email') + '\nÖnskat fokus: ' + (data.get('message') || 'Vi berättar gärna mer vid ett samtal.') + '\n\nVänliga hälsningar';
  const link = 'mailto:info@marketing-cm.at?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  document.getElementById('form-status').textContent = 'Om e-postappen inte öppnas kan du skriva till info@marketing-cm.at.';
  window.location.href = link;
});
