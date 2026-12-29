/* Local navigation and inquiry drafts only. No fetch, analytics or persistence. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const menu = $('.menu-toggle'), nav = $('#site-nav');
  const closeMenu = () => { menu.setAttribute('aria-expanded','false'); nav.classList.remove('is-open'); };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded',String(open)); nav.classList.toggle('is-open',open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMenu));
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
  });
  window.matchMedia('(min-width:1151px)').addEventListener('change',closeMenu);
  const picker = $('#property-choice');
  if (picker) picker.addEventListener('change', () => {
    const option = picker.selectedOptions[0];
    $('#property-summary').textContent = option.dataset.summary;
    $('#property-inquiry-link').href = option.dataset.url;
    $('#property-inquiry-link').textContent = `Inquire at ${option.textContent}`;
  });
  const form = $('#care-inquiry');
  if (!form) return;
  const propertyName = document.body.dataset.propertyName;
  const slug = document.body.dataset.property;
  const review = $('#inquiry-review'), error = $('#form-error');
  let draft = '';
  const pad = n => String(n).padStart(2,'0');
  const iso = date => `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
  const today = new Date(); today.setHours(0,0,0,0);
  const parse = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y,m,d] = value.split('-').map(Number), date = new Date(y,m-1,d);
    return iso(date) === value ? date : null;
  };
  const pretty = value => parse(value).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  $('#arrival').min = iso(today); $('#departure').min = iso(today);
  $('#arrival').addEventListener('input', () => {
    const date = parse($('#arrival').value);
    if (!date) { $('#departure').min=iso(today); return; }
    const next = new Date(date); next.setDate(next.getDate()+1); $('#departure').min=iso(next);
  });
  function clearErrors() {
    error.hidden=true; error.replaceChildren();
    form.querySelectorAll('[aria-invalid]').forEach(field => { field.removeAttribute('aria-invalid'); field.removeAttribute('aria-errormessage'); });
  }
  form.addEventListener('input',event => { event.target.removeAttribute('aria-invalid'); event.target.removeAttribute('aria-errormessage'); });
  form.addEventListener('submit',event => {
    event.preventDefault(); clearErrors();
    const errors=[];
    const add=(id,message) => { if (!errors.some(e=>e.id===id)) errors.push({id,message}); };
    if (!$('#purpose').value) add('purpose','Choose the type of inquiry you would like to make.');
    const guests=Number($('#guests').value);
    if (!$('#guests').value || !Number.isSafeInteger(guests) || guests<1) add('guests','Enter a whole number of guests of at least 1.');
    for (const id of ['arrival','departure']) {
      const value=$(`#${id}`).value;
      if (value && (!parse(value) || parse(value)<today)) add(id,`Choose a valid preferred ${id} date of today or later.`);
    }
    const arrival=parse($('#arrival').value),departure=parse($('#departure').value);
    if (arrival && departure && departure<=arrival) add('departure','Preferred departure must be after preferred arrival.');
    if ($('#guest-email').value && !$('#guest-email').validity.valid) add('guest-email','Enter a valid email address, or leave it blank for this local draft.');
    for (const id of ['guest-name','guest-email','duration','questions']) {
      const field=$(`#${id}`);
      if (field.value.length>field.maxLength) add(id,`Keep this field within ${field.maxLength} characters.`);
    }
    if (errors.length) {
      const title=document.createElement('strong'); title.textContent='Check your inquiry details:';
      const list=document.createElement('ul');
      errors.forEach(({id,message}) => {
        const li=document.createElement('li'),link=document.createElement('a');
        link.href=`#${id}`; link.textContent=message;
        link.addEventListener('click',e=>{e.preventDefault();$(`#${id}`).focus()});
        li.append(link);list.append(li);
        $(`#${id}`).setAttribute('aria-invalid','true');$(`#${id}`).setAttribute('aria-errormessage','form-error');
      });
      error.append(title,list); error.hidden=false; $(`#${errors[0].id}`).focus(); return;
    }
    const rows=[['Property',propertyName],['Inquiry',$('#purpose').value],['Preferred arrival',arrival?pretty($('#arrival').value):'To discuss'],['Preferred departure',departure?pretty($('#departure').value):'To discuss'],['Guests, including companions',String(guests)],['Approximate stay length',$('#duration').value.trim()||'To discuss']];
    if ($('#region').value) rows.push(['Travelling from',$('#region').value]);
    if ($('#guest-name').value.trim()) rows.push(['Name',$('#guest-name').value.trim()]);
    if ($('#guest-email').value.trim()) rows.push(['Email',$('#guest-email').value.trim()]);
    const details=$('#review-details'); details.replaceChildren();
    rows.forEach(([label,value]) => {const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;row.append(dt,dd);details.append(row)});
    const notes=$('#questions').value.trim(); $('#review-notes').textContent=notes;$('#review-notes').hidden=!notes;
    draft=`${propertyName.toUpperCase()} — LOCAL INQUIRY DRAFT\nNot sent. Inquiry only; no instant booking or payment.\n\n${rows.map(([a,b])=>`${a}: ${b}`).join('\n')}\n${notes?`\nTravel and accommodation questions:\n${notes}\n`:''}\nThis is not a reservation, clinical consultation or treatment plan. Clinical arrangements and lodging require separate confirmation.\nInquiry delivery is not connected.\n`;
    form.hidden=true;review.hidden=false;$('#review-title').focus();
  });
  $('#edit-inquiry').addEventListener('click',()=>{review.hidden=true;form.hidden=false;$('#purpose').focus();$('#download-status').textContent=''});
  $('#download-inquiry').addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([draft],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download=`moksha-${slug}-inquiry.txt`;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);$('#download-status').textContent='Draft download requested. Nothing has been sent to the property or clinic.';
  });
})();
