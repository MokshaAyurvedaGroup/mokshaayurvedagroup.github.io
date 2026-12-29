/* Local prototype only. No fetch, storage, analytics, booking or payment calls. */
(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const form = $('#inquiry-form');
  const review = $('#inquiry-review');
  const errorBox = $('#form-error');
  let activeType = 'stay';
  let draftText = '';
  const labels = { stay: 'Extended villa stay inquiry', event: 'Event-space rental inquiry' };
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const parseDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return iso(date) === value ? date : null;
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const addDays = (date, days) => { const next = new Date(date); next.setDate(next.getDate() + days); return next; };
  const addMonths = (date, months) => {
    const next = new Date(date);
    const day = next.getDate();
    next.setDate(1);
    next.setMonth(next.getMonth() + months);
    const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    next.setDate(Math.min(day, lastDay));
    return next;
  };
  const nightsBetween = (a, b) => (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000;
  const prettyDate = (value) => parseDate(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  ['arrival', 'event-date'].forEach((id) => { $(`#${id}`).min = iso(today); });

  function updateDuration() {
    const arrival = parseDate($('#arrival').value);
    const departure = parseDate($('#departure').value);
    $('#departure').min = iso(addDays(arrival || today, 42));
    if (arrival) $('#departure').max = iso(addMonths(arrival, 3));
    else $('#departure').removeAttribute('max');
    const hint = $('#stay-duration');
    if (!arrival || !departure) { hint.textContent = 'Select dates to see your stay length.'; return; }
    const nights = nightsBetween(arrival, departure);
    if (nights <= 0) hint.textContent = 'Departure must be after arrival.';
    else if (nights < 42) hint.textContent = `${nights} night${nights === 1 ? '' : 's'} selected. Extended stays start at 42 nights (six weeks).`;
    else if (departure > addMonths(arrival, 3)) hint.textContent = `${nights} nights selected. Choose a departure within three calendar months of arrival.`;
    else hint.textContent = `${nights} nights · within the six-week to three-month stay range. Availability is unconfirmed.`;
  }
  $('#arrival').addEventListener('input', updateDuration);
  $('#departure').addEventListener('input', updateDuration);
  updateDuration();

  function clearErrors() {
    errorBox.hidden = true;
    errorBox.replaceChildren();
    form.querySelectorAll('[aria-invalid]').forEach((field) => {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-errormessage');
    });
  }
  function editDraft(focus = false) {
    review.hidden = true;
    form.hidden = false;
    $('#form-step').hidden = false;
    $('#download-status').textContent = '';
    if (focus) $(`#panel-${activeType} input`).focus();
  }
  function selectType(type, focus = false) {
    if (!tabs.some(tab => tab.dataset.type === type)) return;
    activeType = type;
    tabs.forEach((tab) => {
      const selected = tab.dataset.type === type;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = $(`#${tab.getAttribute('aria-controls')}`);
      panel.hidden = !selected;
      panel.querySelectorAll('input').forEach((input) => { input.disabled = !selected; });
      if (selected && focus) tab.focus();
    });
    clearErrors();
    editDraft();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectType(tab.dataset.type));
    tab.addEventListener('keydown', (event) => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      selectType(tabs[target].dataset.type, true);
    });
  });
  document.querySelectorAll('[data-offering]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      selectType(link.dataset.offering);
      $('#plan').scrollIntoView();
      // Focus makes the destination clear to keyboard and screen-reader users.
      $(`#tab-${link.dataset.offering}`).focus({ preventScroll: true });
    });
  });
  form.addEventListener('input', (event) => {
    if (event.target.hasAttribute('aria-invalid')) {
      event.target.removeAttribute('aria-invalid');
      event.target.removeAttribute('aria-errormessage');
    }
  });

  function validate() {
    const errors = [];
    const addError = (id, message) => { if (!errors.some((error) => error.id === id)) errors.push({ id, message }); };
    const panel = $(`#panel-${activeType}`);
    panel.querySelectorAll('input').forEach((field) => {
      const label = document.querySelector(`label[for="${field.id}"]`).childNodes[0].textContent.trim();
      if (!field.value.trim()) { addError(field.id, `Enter ${label.toLowerCase()}.`); return; }
      if (field.type === 'number' && (!Number.isSafeInteger(Number(field.value)) || Number(field.value) < 1)) addError(field.id, `${label} must be a whole number of at least 1.`);
      if (field.type === 'date') {
        const date = parseDate(field.value);
        if (!date) addError(field.id, `Enter a valid ${label.toLowerCase()}.`);
        else if (date < today) addError(field.id, `${label} must be today or later.`);
      }
      if (field.type === 'text' && field.value.trim().length > field.maxLength) addError(field.id, `Keep ${label.toLowerCase()} within ${field.maxLength} characters.`);
    });
    if (activeType === 'stay') {
      const arrival = parseDate($('#arrival').value), departure = parseDate($('#departure').value);
      if (arrival && departure) {
        if (nightsBetween(arrival, departure) < 42) addError('departure', 'Choose a departure at least 42 nights (six weeks) after arrival.');
        else if (departure > addMonths(arrival, 3)) addError('departure', 'Choose a departure within three calendar months of arrival.');
      }
    }
    if ($('#notes').value.length > 2000) addError('notes', 'Keep your notes within 2,000 characters.');
    return errors;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();
    const errors = validate();
    if (errors.length) {
      const heading = document.createElement('strong');
      heading.textContent = 'Check your visit details:';
      const list = document.createElement('ul');
      errors.forEach(({ id, message }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${id}`;
        link.textContent = message;
        link.addEventListener('click', (e) => { e.preventDefault(); $(`#${id}`).focus(); });
        item.append(link); list.append(item);
        $(`#${id}`).setAttribute('aria-invalid', 'true');
        $(`#${id}`).setAttribute('aria-errormessage', 'form-error');
      });
      errorBox.append(heading, list);
      errorBox.hidden = false;
      $(`#${errors[0].id}`).focus();
      return;
    }
    const rows = [['Visit', labels[activeType]]];
    if (activeType === 'stay') {
      rows.push(['Preferred arrival', prettyDate($('#arrival').value)], ['Preferred departure', prettyDate($('#departure').value)], ['Stay length', `${nightsBetween(parseDate($('#arrival').value), parseDate($('#departure').value))} nights`], ['Guests', String(Number($('#stay-guests').value))]);
    } else {
      rows.push(['Gathering', $('#event-kind').value.trim()], ['Preferred date', prettyDate($('#event-date').value)], ['Estimated guests', String(Number($('#event-guests').value))]);
    }
    rows.push(['Date flexibility', $('#flexible').checked ? 'Dates are flexible' : 'Preferred dates as entered']);
    const interests = [...form.querySelectorAll('input[name="interests"]:checked')].map(input => input.value);
    if (interests.length) rows.push(['Experience interests', interests.join(', ')]);
    const details = $('#review-details');
    details.replaceChildren();
    rows.forEach(([label, value]) => {
      const row = document.createElement('div'), term = document.createElement('dt'), description = document.createElement('dd');
      term.textContent = label; description.textContent = value;
      row.append(term, description); details.append(row);
    });
    const notes = $('#notes').value.trim();
    $('#review-notes').textContent = notes ? `Additional notes\n${notes}` : '';
    $('#review-notes').hidden = !notes;
    draftText = `MOKSHA VERDE — LOCAL INQUIRY DRAFT\nInquiry only — subject to review. No instant booking.\nNot sent. No availability checked, reservation made, or payment taken.\n\n${rows.map(([key, value]) => `${key}: ${value}`).join('\n')}\n${notes ? `\nAdditional notes:\n${notes}\n` : ''}\nRates, availability, occupancy/capacity, arrangements, accessibility and policies require property confirmation.\nInquiry delivery and payment are not connected.\n`;
    form.hidden = true;
    $('#form-step').hidden = true;
    review.hidden = false;
    $('#review-title').focus();
  });
  $('#edit-draft').addEventListener('click', () => editDraft(true));
  $('#download-draft').addEventListener('click', () => {
    const blob = new Blob([draftText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moksha-verde-${activeType}-inquiry.txt`;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('#download-status').textContent = 'Draft download requested. Nothing has been sent to the property.';
  });

  const menu = $('.menu-toggle'), nav = $('#site-nav');
  function closeMenu() { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); } });
  window.matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);
  // Explicitly opt out of browser form autofill; this prototype retains values only in page memory.
  form.autocomplete = 'off';
})();
