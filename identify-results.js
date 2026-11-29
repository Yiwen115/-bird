(() => {
  const host = document.getElementById('identifyResult');
  if (!host) return;

  const enhance = () => {
    if (host.querySelector('.identify-report')) return;
    const lead = host.querySelector('.identify-lead');
    const candidates = host.querySelector('.candidate-panel');
    const vision = host.querySelector('.vision-summary');
    const actions = host.querySelector('.identify-actions');
    if (!lead && !candidates && !vision) return;

    host.classList.remove('result-placeholder');
    const report = document.createElement('div');
    report.className = 'identify-report';

    const head = document.createElement('div');
    head.className = 'identify-report-head';

    const photo = document.createElement('div');
    photo.className = 'identify-report-photo';
    const preview = document.getElementById('imagePreview');
    const src = preview && !preview.classList.contains('hidden') ? preview.src : '';
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '本次送交辨識的鳥類照片';
      photo.appendChild(img);
    } else {
      photo.classList.add('no-photo');
      photo.textContent = 'BIRDSCOPE / FIELD IMAGE';
    }
    const photoTag = document.createElement('span');
    photoTag.className = 'identify-photo-tag';
    photoTag.textContent = '本次辨識影像';
    photo.appendChild(photoTag);
    head.appendChild(photo);

    if (lead) {
      lead.classList.add('identify-lead-card');
      head.appendChild(lead);
    }
    report.appendChild(head);

    const sections = [...host.children].filter(el => el !== lead && el !== actions);
    sections.forEach(section => {
      if (section.classList.contains('candidate-panel')) {
        section.classList.add('identify-report-section');
        section.querySelectorAll('.candidate-row').forEach(row => {
          row.classList.add('candidate-row-designed');
          const score = row.querySelector('strong');
          if (score && !row.querySelector('.candidate-meter')) {
            const raw = Number.parseFloat(score.textContent);
            const meter = document.createElement('span');
            meter.className = 'candidate-meter';
            const fill = document.createElement('i');
            fill.style.width = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) + '%' : '0%';
            meter.appendChild(fill);
            score.insertAdjacentElement('afterend', meter);
          }
        });
      } else if (section.classList.contains('vision-summary')) {
        section.classList.add('identify-report-section', 'vision-summary-designed');
      } else {
        section.classList.add('identify-report-section');
      }
      report.appendChild(section);
    });

    if (actions) {
      actions.classList.add('identify-report-actions');
      report.appendChild(actions);
    }
    host.replaceChildren(report);
  };

  const observer = new MutationObserver(enhance);
  observer.observe(host, { childList: true, subtree: false });
  enhance();
})();
