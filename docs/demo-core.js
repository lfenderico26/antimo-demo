/* ============================================================
   Antimo Barberia — Demo interattiva · core
   ============================================================ */
(function () {
  'use strict';

  const ic = (name, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Dati demo ---------- */
  const SERVICES = [
    { id: 'taglio', name: 'Taglio classico', desc: 'Consulenza, lavaggio, taglio e styling finale.', price: 25, dur: 30, icon: 'scissors' },
    { id: 'combo', name: 'Taglio + barba', desc: 'Il rituale completo: taglio, barba modellata e rifinitura a rasoio.', price: 40, dur: 50, icon: 'sparkles', tag: 'Il più richiesto' },
    { id: 'barba', name: 'Barba e rifinitura', desc: 'Contorni netti, panno caldo, olio e balsamo lenitivo.', price: 18, dur: 25, icon: 'scissors' },
    { id: 'bambino', name: 'Taglio bambino', desc: 'Fino a 12 anni. Con calma, anche alla prima esperienza.', price: 16, dur: 25, icon: 'user' }
  ];
  const SERVICE_MAP = Object.fromEntries(SERVICES.map(s => [s.id, s]));

  const BARBERS = [
    { id: 'marco', name: 'Marco', role: 'Barbiere senior' },
    { id: 'luca', name: 'Luca', role: 'Barbiere' },
    { id: 'davide', name: 'Davide', role: 'Barbiere' }
  ];
  const BARBER_MAP = Object.fromEntries(BARBERS.map(b => [b.id, b]));

  const DAYS = [
    { id: '2027-01-21', short: 'Gio', n: 21, long: 'Giovedì 21 gennaio', med: 'Gio 21 gen' },
    { id: '2027-01-22', short: 'Ven', n: 22, long: 'Venerdì 22 gennaio', med: 'Ven 22 gen' },
    { id: '2027-01-23', short: 'Sab', n: 23, long: 'Sabato 23 gennaio', med: 'Sab 23 gen' }
  ];
  const DAY_MAP = Object.fromEntries(DAYS.map(d => [d.id, d]));
  const SLOTS = ['09:00', '10:00', '11:30', '12:30', '15:00', '16:30', '18:00'];

  /* Agenda di esempio: giorno → barbiere → [cliente, servizio, orario] */
  const SAMPLE_AGENDA = {
    '2027-01-21': {
      marco: [
        ['Matteo Conti', 'taglio', '09:00'],
        ['Emanuele Gallo', 'combo', '10:00'],
        ['Elena Bianchi', 'barba', '11:30'],
        ['Paolo Greco', 'combo', '15:00'],
        ['Roberto Fabbri', 'combo', '18:00']
      ],
      luca: [
        ['Davide Sala', 'taglio', '09:00'],
        ['Simone Ferri', 'combo', '11:30'],
        ['Lorenzo Vitale', 'combo', '12:30'],
        ['Tommaso Riva', 'bambino', '15:00'],
        ['Marco De Santis', 'barba', '18:00']
      ],
      davide: [
        ['Federico Lombardi', 'combo', '10:00'],
        ['Stefano Conti', 'barba', '11:30'],
        ['Pietro Galli', 'taglio', '12:30'],
        ['Enrico Moretti', 'combo', '15:00'],
        ['Gabriele Testa', 'combo', '16:30']
      ]
    },
    '2027-01-22': {
      marco: [
        ['Alessio Bruno', 'taglio', '09:00'],
        ['Emanuele Gallo', 'combo', '11:30'],
        ['Paolo Greco', 'combo', '12:30'],
        ['Roberto Fabbri', 'barba', '15:00'],
        ['Andrea Ricci', 'combo', '16:30']
      ],
      luca: [
        ['Davide Sala', 'combo', '09:00'],
        ['Simone Ferri', 'combo', '10:00'],
        ['Tommaso Riva', 'bambino', '12:30'],
        ['Giulio Romano', 'combo', '15:00'],
        ['Marco De Santis', 'taglio', '16:30']
      ],
      davide: [
        ['Federico Lombardi', 'taglio', '09:00'],
        ['Stefano Conti', 'combo', '10:00'],
        ['Pietro Galli', 'bambino', '11:30'],
        ['Enrico Moretti', 'combo', '15:00'],
        ['Gabriele Testa', 'combo', '16:30'],
        ['Simone Rizzo', 'taglio', '18:00']
      ]
    },
    '2027-01-23': {
      marco: [
        ['Matteo Conti', 'combo', '09:00'],
        ['Emanuele Gallo', 'taglio', '10:00'],
        ['Andrea Russo', 'barba', '11:30'],
        ['Paolo Greco', 'combo', '15:00'],
        ['Roberto Fabbri', 'taglio', '16:30']
      ],
      luca: [
        ['Davide Sala', 'taglio', '09:00'],
        ['Simone Ferri', 'combo', '10:00'],
        ['Lorenzo Vitale', 'barba', '11:30'],
        ['Sara Conti', 'bambino', '12:30'],
        ['Giulio Romano', 'combo', '15:00']
      ],
      davide: [
        ['Federico Lombardi', 'combo', '09:00'],
        ['Stefano Conti', 'barba', '11:30'],
        ['Pietro Galli', 'taglio', '12:30'],
        ['Enrico Moretti', 'combo', '15:00'],
        ['Gabriele Testa', 'combo', '16:30'],
        ['Simone Rizzo', 'taglio', '18:00']
      ]
    }
  };

  /* Richieste di esempio: apptKey punta a un appuntamento dell'agenda di esempio */
  const SAMPLE_REQUESTS = [
    { id: 's1', name: 'Elena Bianchi', initials: 'EB', tone: 'warm', service: 'Barba e rifinitura', barberId: 'marco', type: 'move', apptKey: '2027-01-21|marco|11:30', from: { dayId: '2027-01-21', slot: '11:30' }, to: { dayId: '2027-01-22', slot: '10:00' }, when: '2 min fa', source: 'app' },
    { id: 's2', name: 'Paolo Greco', initials: 'PG', tone: 'green', service: 'Taglio + barba', barberId: 'marco', type: 'cancel', apptKey: '2027-01-21|marco|15:00', from: { dayId: '2027-01-21', slot: '15:00' }, reason: 'Imprevisto di lavoro', when: '18 min fa', source: 'wa' },
    { id: 's3', name: 'Sara Conti', initials: 'SC', tone: 'blue', service: 'Taglio bambino', barberId: 'luca', type: 'move', apptKey: '2027-01-23|luca|12:30', from: { dayId: '2027-01-23', slot: '12:30' }, to: { dayId: '2027-01-23', slot: '16:30' }, when: '1 h fa', source: 'site' }
  ];

  const SAMPLE_APP_BOOKING = { key: 'sample-app', sample: true, name: 'Luca Bianchi', serviceId: 'combo', barberId: 'marco', dayId: '2027-01-21', slot: '16:30', price: 40, dur: 50, source: 'app' };

  /* ---------- Store ---------- */
  const KEY = 'antimo_demo_v4';
  const freshState = () => ({ bookings: [], requests: [], handled: {}, mods: {}, closure: { from: '2027-02-08', to: '2027-02-15', notify: true } });
  let state = loadState();
  function loadState() {
    try { const raw = localStorage.getItem(KEY); if (raw) return Object.assign(freshState(), JSON.parse(raw)); } catch (e) { /* ignore */ }
    return freshState();
  }
  function saveState() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function emit() { document.dispatchEvent(new CustomEvent('antimo:change')); }

  /* ---------- Helpers ---------- */
  const pad = n => String(n).padStart(2, '0');
  const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function slotMinutes(slot) { const [h, m] = slot.split(':').map(Number); return h * 60 + m; }
  function fmtDaySlot(o) { const d = DAY_MAP[o.dayId]; return d ? `${d.short} ${d.n} · ${o.slot}` : o.slot; }
  function fmtDayLong(id) { const d = DAY_MAP[id]; return d ? d.long : id; }
  function fmtClosure(from, to) {
    const f = new Date(from + 'T12:00:00'), t = new Date(to + 'T12:00:00');
    if (isNaN(f) || isNaN(t)) return '—';
    if (f.getFullYear() === t.getFullYear() && f.getMonth() === t.getMonth()) return `${f.getDate()} – ${t.getDate()} ${MONTHS[t.getMonth()]} ${t.getFullYear()}`;
    return `${f.getDate()} ${MONTHS[f.getMonth()]} – ${t.getDate()} ${MONTHS[t.getMonth()]} ${t.getFullYear()}`;
  }
  function waLink(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  const apptKey = (dayId, barberId, slot) => dayId + '|' + barberId + '|' + slot;
  const SLOT_BLOCK = 50;

  /* Tutti gli appuntamenti effettivi: agenda di esempio (con modifiche approvate) + prenotazioni demo */
  function allAppointments() {
    const out = [];
    Object.keys(SAMPLE_AGENDA).forEach(dayId => {
      Object.keys(SAMPLE_AGENDA[dayId]).forEach(barberId => {
        SAMPLE_AGENDA[dayId][barberId].forEach(([name, serviceId, slot]) => {
          const key = apptKey(dayId, barberId, slot);
          const mod = state.mods[key];
          if (mod === 'removed') return;
          const loc = (mod && typeof mod === 'object') ? mod : { dayId, slot };
          out.push({ key, name, serviceId, barberId, dayId: loc.dayId, slot: loc.slot, kind: 'sample' });
        });
      });
    });
    const sMod = state.mods['sample-app'];
    if (sMod !== 'removed') {
      const loc = (sMod && typeof sMod === 'object') ? sMod : SAMPLE_APP_BOOKING;
      out.push({ key: 'sample-app', name: SAMPLE_APP_BOOKING.name, serviceId: SAMPLE_APP_BOOKING.serviceId, barberId: SAMPLE_APP_BOOKING.barberId, dayId: loc.dayId, slot: loc.slot, kind: 'app' });
    }
    state.bookings.forEach(b => {
      out.push({ key: b.id, name: (b.customer && b.customer.name) ? b.customer.name : 'Cliente', serviceId: b.serviceId, barberId: b.barberId, dayId: b.dayId, slot: b.slot, kind: 'booking', source: b.source });
    });
    return out;
  }

  function isBusy(barberId, dayId, slot, excludeKeys = []) {
    const start = slotMinutes(slot);
    return allAppointments().some(a => {
      if (a.barberId !== barberId || a.dayId !== dayId || excludeKeys.includes(a.key)) return false;
      const svc = SERVICE_MAP[a.serviceId] || { dur: 30 };
      const aStart = slotMinutes(a.slot);
      return start < aStart + svc.dur && start + SLOT_BLOCK > aStart;
    });
  }
  function isSlotAvailable(barberId, dayId, slot) {
    if (barberId === 'any') return BARBERS.some(b => !isBusy(b.id, dayId, slot));
    return !isBusy(barberId, dayId, slot);
  }
  function resolveBarber(barberId, dayId, slot) {
    if (barberId !== 'any') return BARBER_MAP[barberId];
    return BARBERS.find(b => !isBusy(b.id, dayId, slot)) || BARBERS[0];
  }
  function allRequests() { return [...SAMPLE_REQUESTS, ...state.requests]; }
  function pendingRequests() { return allRequests().filter(r => !state.handled[r.id]); }
  function latestRequestFor(key) {
    const list = state.requests.filter(r => r.bookingKey === key);
    return list.length ? list[list.length - 1] : null;
  }
  function requestStatus(req) { return req ? (state.handled[req.id] || 'pending') : null; }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(msg, warn) {
    const el = $('#toast'); if (!el) return;
    el.innerHTML = ic(warn ? 'info' : 'check') + `<span>${esc(msg)}</span>`;
    el.classList.toggle('warn', !!warn);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  /* ---------- View routing ---------- */
  const VIEWS = ['panoramica', 'sito', 'app', 'dashboard'];
  function showView(name, opts = {}) {
    if (!VIEWS.includes(name)) name = 'panoramica';
    $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
    $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === name));
    if (!opts.fromHash) {
      const target = '#' + name;
      if (location.hash !== target) { try { history.pushState(null, '', target); } catch (e) { location.hash = name; } }
    }
    if (!opts.noScroll) window.scrollTo({ top: 0, behavior: opts.instant ? 'auto' : 'smooth' });
  }

  /* ---------- Calendario .ics ---------- */
  function downloadICS(booking) {
    const svc = SERVICE_MAP[booking.serviceId]; const day = DAY_MAP[booking.dayId];
    if (!svc || !day) return;
    const [hh, mm] = booking.slot.split(':').map(Number);
    const start = new Date(2027, 0, day.n, hh, mm, 0);
    const end = new Date(start.getTime() + svc.dur * 60000);
    const fmt = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const barber = resolveBarber(booking.barberId, booking.dayId, booking.slot);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Antimo Barberia//Demo//IT', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@antimo.barberia', 'DTSTAMP:' + fmt(new Date()), 'DTSTART;TZID=Europe/Rome:' + fmt(start), 'DTEND;TZID=Europe/Rome:' + fmt(end),
      'SUMMARY:Antimo Barberia — ' + svc.name, 'LOCATION:Antimo Barberia\\, Via Tortona 14\\, Milano',
      'DESCRIPTION:' + svc.name + ' con ' + barber.name + ' · ' + svc.dur + ' min · € ' + svc.price + '\\nPromemoria demo: dati di esempio.',
      'BEGIN:VALARM', 'TRIGGER:-PT24H', 'ACTION:DISPLAY', 'DESCRIPTION:Promemoria appuntamento Antimo Barberia', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `antimo-${booking.dayId}-${booking.slot.replace(':', '')}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  /* ============================================================
     BOOKING MODAL (sito + nuova prenotazione dashboard)
     ============================================================ */
  const bk = { open: false, mode: 'site', step: 1, serviceId: null, barberId: null, dayId: '2027-01-21', slot: null, customer: { name: 'Luca Bianchi', phone: '+39 333 123 4567' }, confirmed: null };
  const modal = () => $('#bookingModal');
  const bookBody = () => $('#bookBody');

  function openBooking(mode = 'site', serviceId = null) {
    bk.open = true; bk.mode = mode; bk.step = 1; bk.serviceId = serviceId || null; bk.barberId = null; bk.dayId = '2027-01-21'; bk.slot = null; bk.confirmed = null;
    bk.customer = { name: 'Luca Bianchi', phone: '+39 333 123 4567' };
    modal().classList.add('open'); modal().setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
    renderBooking();
  }
  function closeBooking() {
    bk.open = false; modal().classList.remove('open'); modal().setAttribute('aria-hidden', 'true');
    if (!$('#ferieModal').classList.contains('open')) document.body.classList.remove('modal-open');
  }

  function stepTitle() {
    if (bk.confirmed) return 'Prenotazione confermata';
    return ['', 'Scegli il servizio', 'Scegli il barbiere', 'Quando vuoi venire?', 'Conferma i dettagli'][bk.step];
  }

  function renderBooking() {
    if (!bk.open) return;
    const kicker = bk.confirmed ? (bk.mode === 'dashboard' ? 'Agenda aggiornata' : 'Fatto') : (bk.mode === 'dashboard' ? 'Nuova prenotazione' : 'Sito web · Prenotazione online');
    $('#bookKicker').textContent = kicker;
    $('#bookTitle').textContent = stepTitle();
    const back = $('#bookBack'); back.classList.toggle('hidden', bk.confirmed || bk.step <= 1);
    const prog = $$('#bookProgress span');
    prog.forEach((s, i) => {
      const n = i + 1;
      s.classList.toggle('on', !bk.confirmed && n === bk.step);
      s.classList.toggle('done', !!bk.confirmed || n < bk.step);
    });
    $('#bookProgress').style.display = bk.confirmed ? 'none' : 'flex';

    let body = '', foot = '';
    if (bk.confirmed) {
      const b = bk.confirmed; const svc = SERVICE_MAP[b.serviceId]; const barber = resolveBarber(b.barberId, b.dayId, b.slot);
      const note = b.source === 'dashboard' ? 'L’appuntamento è stato inserito in agenda.' : (b.source === 'site' ? 'Ti abbiamo inviato la conferma. Il promemoria arriverà su WhatsApp il giorno prima, con il link per spostare o disdire.' : 'Trovi la prenotazione nella tua app, con notifica push il giorno prima.');
      body = `<div class="bk-done">
        <div class="bk-check">${ic('check')}</div>
        <h3>${b.source === 'dashboard' ? 'Appuntamento aggiunto' : 'Tutto pronto!'}</h3>
        <p>${note}</p>
        <div class="bk-ticket">
          <div class="bk-row"><span>Servizio</span><b>${esc(svc.name)} · € ${svc.price}</b></div>
          <div class="bk-row"><span>Quando</span><b>${fmtDayLong(b.dayId)} · ${b.slot}</b></div>
          <div class="bk-row"><span>Barbiere</span><b>${esc(barber.name)}</b></div>
          <div class="bk-row"><span>Codice</span><b>${b.code}</b></div>
        </div>
      </div>`;
      if (bk.mode === 'dashboard') {
        foot = `<button class="btn btn-soft" data-bk-action="ics" type="button">${ic('download')} Calendario</button><button class="btn btn-ink" data-bk-action="agenda" type="button">Vedi in agenda ${ic('arrow-right')}</button>`;
      } else {
        foot = `<button class="btn btn-soft" data-bk-action="close" type="button">Chiudi</button><button class="btn btn-ink" data-bk-action="ics" type="button">${ic('download')} Aggiungi al calendario</button>`;
      }
    } else if (bk.step === 1) {
      body = `<p class="bk-lead">Cosa vuoi fare oggi? Prezzi e durata sono sempre indicati.</p><div class="bk-options">` +
        SERVICES.map(s => `<button class="bk-option ${bk.serviceId === s.id ? 'sel' : ''}" data-bk-service="${s.id}" type="button"><span class="bo-ic">${ic(s.icon)}</span><span class="bo-main"><strong>${esc(s.name)}${s.tag ? ` <span class="pill pill-accent" style="height:18px;font-size:8px;padding:0 6px;vertical-align:middle">${s.tag}</span>` : ''}</strong><small>${esc(s.desc)}</small></span><span class="bo-price">€ ${s.price}</span></button>`).join('') + `</div>`;
      foot = `<button class="btn btn-ink" data-bk-action="next" type="button" ${bk.serviceId ? '' : 'disabled style="opacity:.35"'} >Continua ${ic('arrow-right')}</button>`;
    } else if (bk.step === 2) {
      body = `<p class="bk-lead">Hai un barbiere di fiducia? Sceglilo, oppure lascia che ti assegniamo il primo disponibile.</p>
        <div class="bk-barbers">` +
        BARBERS.map(b => `<button class="bk-barber ${bk.barberId === b.id ? 'sel' : ''}" data-bk-barber="${b.id}" type="button"><img src="assets/images/team-${b.id}.jpg" alt="${b.name}"><strong>${b.name}</strong><span>${b.role}</span></button>`).join('') + `</div>
        <div class="bk-options"><button class="bk-option ${bk.barberId === 'any' ? 'sel' : ''}" data-bk-barber="any" type="button"><span class="bo-ic">${ic('sparkles')}</span><span class="bo-main"><strong>Nessuna preferenza</strong><small>Ti assegniamo il primo barbiere libero all’orario scelto.</small></span></button></div>`;
      foot = `<button class="btn btn-ink" data-bk-action="next" type="button" ${bk.barberId ? '' : 'disabled style="opacity:.35"'}>Continua ${ic('arrow-right')}</button>`;
    } else if (bk.step === 3) {
      const barber = bk.barberId === 'any' ? 'any' : bk.barberId;
      body = `<p class="bk-lead">Scegli giorno e orario tra quelli davvero liberi.</p>
        <div class="bk-days">` + DAYS.map(d => `<button class="bk-day ${bk.dayId === d.id ? 'sel' : ''}" data-bk-day="${d.id}" type="button"><span>${d.short}</span><b>${d.n}</b></button>`).join('') + `</div>
        <div class="bk-group-label">Orari disponibili · ${esc(fmtDayLong(bk.dayId))}</div>
        <div class="bk-slots">` + SLOTS.map(s => { const busy = !isSlotAvailable(barber, bk.dayId, s); return `<button class="bk-slot ${bk.slot === s ? 'sel' : ''}" data-bk-slot="${s}" type="button" ${busy ? 'disabled' : ''}>${s}</button>`; }).join('') + `</div>
        <p class="bk-note">${ic('shield')} Gli orari barrati sono già occupati. La disponibilità si aggiorna in tempo reale.</p>`;
      foot = `<button class="btn btn-ink" data-bk-action="next" type="button" ${bk.slot ? '' : 'disabled style="opacity:.35"'}>Continua ${ic('arrow-right')}</button>`;
    } else if (bk.step === 4) {
      const svc = SERVICE_MAP[bk.serviceId]; const barber = resolveBarber(bk.barberId, bk.dayId, bk.slot);
      body = `<div class="bk-summary">
          <div class="bk-row"><span>Servizio</span><b>${esc(svc.name)} · ${svc.dur} min</b></div>
          <div class="bk-row"><span>Barbiere</span><b>${esc(barber.name)}</b></div>
          <div class="bk-row"><span>Quando</span><b>${fmtDayLong(bk.dayId)} · ${bk.slot}</b></div>
          <div class="bk-row total"><span>Totale</span><b>€ ${svc.price}</b></div>
        </div>
        <div class="bk-fields">
          <label><span>Nome e cognome</span><input id="bkName" type="text" value="${esc(bk.customer.name)}" autocomplete="name"></label>
          <label><span>Telefono / WhatsApp</span><input id="bkPhone" type="tel" value="${esc(bk.customer.phone)}" autocomplete="tel"></label>
        </div>
        <p class="bk-note">${ic('shield')} ${bk.mode === 'dashboard' ? 'L’appuntamento comparirà subito nell’agenda del giorno selezionato.' : 'Nessun pagamento online: si paga in salone. Il promemoria arriva il giorno prima.'}</p>`;
      foot = `<button class="btn btn-primary" data-bk-action="confirm" type="button">${ic('check')} ${bk.mode === 'dashboard' ? 'Aggiungi all’agenda' : 'Conferma prenotazione'}</button>`;
    }

    bookBody().innerHTML = body;
    bookBody().scrollTop = 0;
    $('#bookFoot').innerHTML = foot;
  }

  function confirmBooking() {
    const svc = SERVICE_MAP[bk.serviceId];
    const barber = resolveBarber(bk.barberId, bk.dayId, bk.slot);
    const booking = {
      id: 'b_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      code: 'ANT-' + Math.floor(1000 + Math.random() * 9000),
      serviceId: svc.id, barberId: barber.id, dayId: bk.dayId, slot: bk.slot, price: svc.price, dur: svc.dur,
      customer: { name: (bk.customer.name || 'Cliente demo').trim(), phone: bk.customer.phone || '' },
      source: bk.mode === 'dashboard' ? 'dashboard' : 'site', createdAt: Date.now()
    };
    state.bookings.push(booking); saveState();
    bk.confirmed = booking;
    if (bk.mode === 'dashboard') { dashDay = booking.dayId; }
    renderBooking();
    emit();
    toast(bk.mode === 'dashboard' ? 'Appuntamento aggiunto all’agenda' : 'Prenotazione confermata');
  }

  function handleBookingClick(e) {
    const t = e.target.closest('[data-bk-service],[data-bk-barber],[data-bk-day],[data-bk-slot],[data-bk-action],[data-book-close]');
    if (!t) return;
    if (t.hasAttribute('data-book-close')) { closeBooking(); return; }
    if (t.dataset.bkService) { bk.serviceId = t.dataset.bkService; renderBooking(); return; }
    if (t.dataset.bkBarber) {
      bk.barberId = t.dataset.bkBarber;
      if (bk.slot && !isSlotAvailable(bk.barberId, bk.dayId, bk.slot)) bk.slot = null;
      renderBooking(); return;
    }
    if (t.dataset.bkDay) {
      bk.dayId = t.dataset.bkDay;
      if (bk.slot && !isSlotAvailable(bk.barberId, bk.dayId, bk.slot)) bk.slot = null;
      renderBooking(); return;
    }
    if (t.dataset.bkSlot) {
      if (t.disabled) return;
      bk.slot = t.dataset.bkSlot; renderBooking(); return;
    }
    const action = t.dataset.bkAction;
    if (action === 'next') {
      if (bk.step === 1 && !bk.serviceId) return;
      if (bk.step === 2 && !bk.barberId) return;
      if (bk.step === 3 && !bk.slot) return;
      if (bk.step < 4) { bk.step++; renderBooking(); }
    } else if (action === 'confirm') {
      confirmBooking();
    } else if (action === 'ics') {
      downloadICS(bk.confirmed); toast('File calendario scaricato');
    } else if (action === 'agenda') {
      closeBooking();
      if (dashDay) { renderDashboard(); }
      const cal = $('#view-dashboard'); if (cal) cal.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'close') {
      closeBooking();
    }
  }

  /* ============================================================
     DASHBOARD
     ============================================================ */
  let dashDay = '2027-01-21';

  function agendaFor(dayId) {
    const result = { marco: [], luca: [], davide: [] };
    allAppointments().filter(a => a.dayId === dayId).forEach(a => {
      const svc = SERVICE_MAP[a.serviceId];
      if (!svc || !result[a.barberId]) return;
      const t = slotMinutes(a.slot) - 540;
      if (t < 0 || t > 540) return;
      const online = a.kind !== 'sample';
      const source = a.kind === 'app' ? 'app' : (a.kind === 'booking' ? (a.source === 'dashboard' ? 'dashboard' : 'online') : null);
      result[a.barberId].push({ key: a.key, name: a.name, serviceId: a.serviceId, svc, t, dur: svc.dur, fresh: false, online, source });
    });
    Object.values(result).forEach(list => list.sort((a, b) => a.t - b.t));
    return result;
  }
  function aptHTML(a, barberId) {
    const short = a.dur <= 30;
    const label = a.online ? `${esc(a.svc.name)} · ${a.source === 'dashboard' ? 'in salone' : 'online'}` : `${esc(a.svc.name)} · ${a.dur} min`;
    return `<div class="apt ${barberId} ${short ? 'short' : ''}" style="--t:${a.t};--d:${a.dur}"><strong>${esc(a.name)}</strong><span>${short ? '· ' : ''}${label}</span></div>`;
  }

  function renderAgenda() {
    const day = DAY_MAP[dashDay] || DAYS[0];
    const data = agendaFor(day.id);
    const counts = { marco: data.marco.length, luca: data.luca.length, davide: data.davide.length };
    const total = counts.marco + counts.luca + counts.davide;
    const cols = $('#calCols');
    if (cols) {
      cols.innerHTML = BARBERS.map(b => `<div class="cal-col">${data[b.id].map(a => aptHTML(a, b.id)).join('')}</div>`).join('');
    }
    const setTxt = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };
    setTxt('#thMarco', `${counts.marco} appuntament${counts.marco === 1 ? 'o' : 'i'}`);
    setTxt('#thLuca', `${counts.luca} appuntament${counts.luca === 1 ? 'o' : 'i'}`);
    setTxt('#thDavide', `${counts.davide} appuntament${counts.davide === 1 ? 'o' : 'i'}`);
    setTxt('#calTitle', day.long);
    setTxt('#dashSubtitle', `${day.long} 2027 · ${total} appuntament${total === 1 ? 'o' : 'i'} in programma`);

    // KPI
    const all = [...data.marco, ...data.luca, ...data.davide];
    const morning = all.filter(a => a.t < 240).length;
    const afternoon = total - morning;
    const revenue = all.reduce((sum, a) => sum + a.svc.price, 0);
    const TOTAL_SLOTS = BARBERS.length * SLOTS.length;
    const free = Math.max(0, TOTAL_SLOTS - total);
    setTxt('#kpiCount', String(total));
    $('#kpiCountFoot').innerHTML = `<b>${morning}</b> al mattino · <b>${afternoon}</b> al pomeriggio`;
    setTxt('#kpiRevenue', '€ ' + revenue);
    setTxt('#kpiRevenueFoot', `su ${total} servizi prenotati`);
    $('#kpiSlots').innerHTML = `${free} <small>su ${TOTAL_SLOTS}</small>`;
    setTxt('#kpiSlotsFoot', free > 0 ? `${free} slot ancora liberi in giornata` : 'Agenda completa');

    // week strip
    $$('#weekStrip .ws[data-day]').forEach(w => w.classList.toggle('on', w.dataset.day === day.id));
    const idx = DAYS.findIndex(d => d.id === day.id);
    const prev = $('#dashPrev'), next = $('#dashNext');
    if (prev) prev.style.opacity = idx <= 0 ? '.35' : '1';
    if (next) next.style.opacity = idx >= DAYS.length - 1 ? '.35' : '1';

    // requests
    renderRequests();
  }

  function renderRequests() {
    const pending = pendingRequests();
    const list = $('#reqList');
    const nMove = pending.filter(r => r.type === 'move').length;
    const nCancel = pending.length - nMove;
    setTxt('#kpiReqCount', String(pending.length));
    $('#kpiReqFoot').textContent = pending.length ? `${nMove} spostament${nMove === 1 ? 'o' : 'i'} · ${nCancel} disdett${nCancel === 1 ? 'a' : 'e'}` : 'Nessuna richiesta in attesa';
    const kpiReq = $('#kpiReq'); if (kpiReq) kpiReq.classList.toggle('done', pending.length === 0);
    const sideBadge = $('#sideBadge'); if (sideBadge) { sideBadge.textContent = String(pending.length); sideBadge.classList.toggle('zero', pending.length === 0); }
    const bellDot = $('#bellDot'); if (bellDot) bellDot.classList.toggle('hide', pending.length === 0);
    const pill = $('#reqPill'); if (pill) { pill.textContent = pending.length ? `${pending.length} da gestire` : 'Tutto in ordine'; pill.classList.toggle('done', pending.length === 0); }
    if (!list) return;
    if (!pending.length) {
      list.innerHTML = `<div class="req-empty"><span class="re-ic">${ic('check')}</span><strong>Nessuna richiesta in attesa</strong><p>Spostamenti e disdette dei clienti compariranno qui. Quando ne arriva uno, lo trovi anche tra le notifiche.</p></div>`;
      return;
    }
    list.innerHTML = pending.map(r => {
      const isMove = r.type === 'move';
      const barber = BARBER_MAP[r.barberId];
      const from = fmtDaySlot(r.from); const to = r.to ? fmtDaySlot(r.to) : '';
      const change = isMove
        ? `<span class="dchip">${from}</span>${ic('arrow-right')}<span class="dchip new">${to}</span>`
        : `<span class="dchip">${from}</span><span class="req-reason">«${esc(r.reason || 'Impegno sopraggiunto')}»</span>`;
      return `<div class="req" data-req-id="${r.id}">
        <div class="req-head">
          <span class="req-avatar ${r.tone || 'warm'}">${esc(r.initials || 'CL')}</span>
          <div class="req-who"><strong>${esc(r.name)}</strong><span>${esc(r.service)}${barber ? ' · con ' + barber.name : ''}</span></div>
          <span class="req-type ${isMove ? 'move' : 'cancel'}">${isMove ? 'Spostamento' : 'Disdetta'}</span>
        </div>
        <div class="req-change">${change}<span class="req-when">${esc(r.when || 'Adesso')}</span></div>
        <div class="req-actions">
          <button class="r-btn approve" type="button" data-req-action="approve">${ic('check')} Approva</button>
          <button class="r-btn decline" type="button" data-req-action="reject">Rifiuta</button>
          <button class="r-wa js-wa" type="button" aria-label="Scrivi su WhatsApp" data-msg="Ciao ${esc(r.name)}! Ti scriviamo da Antimo Barberia riguardo alla tua richiesta."><svg class="ic wa-fill"><use href="#i-wa"/></svg></button>
        </div>
      </div>`;
    }).join('');
  }

  function handleRequest(id, action) {
    const req = allRequests().find(r => r.id === id);
    if (!req || state.handled[id]) return;
    const approved = action === 'approve';
    if (approved) {
      const apptId = req.apptKey || (req.bookingKey === 'sample-app' ? 'sample-app' : null);
      if (apptId) {
        if (req.type === 'move' && req.to && isBusy(req.barberId, req.to.dayId, req.to.slot, [apptId])) {
          toast(fmtDaySlot(req.to) + ' non è più libero per ' + ((BARBER_MAP[req.barberId] || {}).name || 'il barbiere') + ': contatta il cliente', true);
          return;
        }
        state.handled[id] = 'approved';
        state.mods[apptId] = req.type === 'move' ? { dayId: req.to.dayId, slot: req.to.slot } : 'removed';
      } else if (req.bookingKey) {
        const b = state.bookings.find(x => x.id === req.bookingKey);
        if (b && req.type === 'move' && req.to) {
          if (isBusy(req.barberId, req.to.dayId, req.to.slot, [b.id])) {
            toast(fmtDaySlot(req.to) + ' non è più libero: contatta il cliente', true);
            return;
          }
          b.dayId = req.to.dayId; b.slot = req.to.slot;
        } else if (b && req.type === 'cancel') {
          state.bookings = state.bookings.filter(x => x.id !== b.id);
        }
        state.handled[id] = 'approved';
      }
    } else {
      state.handled[id] = 'rejected';
    }
    saveState(); emit(); renderDashboard();
    if (approved) toast(req.type === 'move' ? 'Spostamento approvato · cliente avvisato' : 'Disdetta approvata · slot liberato');
    else toast('Richiesta rifiutata · il cliente riceverà un messaggio', true);
  }
  function renderClosure() {
    const c = state.closure || { from: '2027-02-08', to: '2027-02-15', notify: true };
    const label = fmtClosure(c.from, c.to);
    setTxt('#closureTitle', label);
    setTxt('#sideClosure', label);
    setTxt('#closureSub', c.notify ? 'Ferie programmate · il salone sarà chiuso' : 'Ferie programmate · nessun avviso pubblico');
  }

  function renderDashboard() {
    if (!$('#dash')) return;
    renderAgenda();
    renderClosure();
  }
  function setTxt(sel, txt) { const el = $(sel); if (el) el.textContent = txt; }

  /* Ferie modal */
  function openFerie() {
    const c = state.closure;
    $('#ferieFrom').value = c.from; $('#ferieTo').value = c.to; $('#ferieShow').checked = c.notify !== false;
    $('#ferieModal').classList.add('open'); $('#ferieModal').setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
  }
  function closeFerie() {
    $('#ferieModal').classList.remove('open'); $('#ferieModal').setAttribute('aria-hidden', 'true');
    if (!modal().classList.contains('open')) document.body.classList.remove('modal-open');
  }
  function saveFerie() {
    const from = $('#ferieFrom').value, to = $('#ferieTo').value;
    if (!from || !to) { toast('Inserisci entrambe le date', true); return; }
    if (from > to) { toast('La data di fine deve essere dopo quella di inizio', true); return; }
    state.closure = { from, to, notify: $('#ferieShow').checked };
    saveState(); renderClosure(); closeFerie(); emit();
    toast('Disponibilità aggiornata · prenotazioni bloccate nel periodo');
  }

  /* ============================================================
     INIT
     ============================================================ */
  function initCore() {
    // Routing
    document.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]');
      if (nav) { e.preventDefault(); showView(nav.dataset.nav); return; }
      const scroll = e.target.closest('[data-scroll]');
      if (scroll) {
        e.preventDefault();
        const el = document.getElementById(scroll.dataset.scroll);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const book = e.target.closest('[data-book]');
      if (book) { e.preventDefault(); openBooking(book.dataset.bookMode || 'site', book.dataset.book || null); return; }
      const wa = e.target.closest('.js-wa');
      if (wa) { e.preventDefault(); window.open(waLink(wa.dataset.msg || 'Ciao Antimo! Vorrei prenotare un appuntamento.'), '_blank', 'noopener'); return; }
    });

    window.addEventListener('hashchange', () => {
      const h = location.hash.replace('#', '');
      if (VIEWS.includes(h)) showView(h, { fromHash: true, instant: true });
    });

    // booking modal events
    modal().addEventListener('click', handleBookingClick);
    $('#bookBack').addEventListener('click', () => { if (bk.confirmed) return; if (bk.step > 1) { bk.step--; renderBooking(); } });
    $('#bookBody').addEventListener('input', e => {
      if (e.target.id === 'bkName') bk.customer.name = e.target.value;
      if (e.target.id === 'bkPhone') bk.customer.phone = e.target.value;
    });

    // dashboard events
    $('#dashPrev').addEventListener('click', () => { const i = DAYS.findIndex(d => d.id === dashDay); if (i > 0) { dashDay = DAYS[i - 1].id; renderDashboard(); } });
    $('#dashNext').addEventListener('click', () => { const i = DAYS.findIndex(d => d.id === dashDay); if (i < DAYS.length - 1) { dashDay = DAYS[i + 1].id; renderDashboard(); } });
    $('#dashToday').addEventListener('click', () => { dashDay = DAYS[0].id; renderDashboard(); });
    $('#weekStrip').addEventListener('click', e => { const w = e.target.closest('.ws[data-day]'); if (w) { dashDay = w.dataset.day; renderDashboard(); } });
    $('#dashBell').addEventListener('click', () => { const el = $('#dashRequests'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    $('#reqHelp').addEventListener('click', () => toast('Approva o rifiuta: il cliente viene avvisato e l’agenda si aggiorna'));
    $('#reqList').addEventListener('click', e => {
      const btn = e.target.closest('[data-req-action]');
      if (!btn) return;
      const card = btn.closest('[data-req-id]'); if (!card) return;
      handleRequest(card.dataset.reqId, btn.dataset.reqAction);
    });
    $('#openFerie').addEventListener('click', openFerie);
    $('#openFerie2').addEventListener('click', openFerie);
    $('#saveFerie').addEventListener('click', saveFerie);
    $('#ferieModal').addEventListener('click', e => { if (e.target.closest('[data-ferie-close]')) closeFerie(); });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if ($('#ferieModal').classList.contains('open')) closeFerie();
        else if (bk.open) closeBooking();
      }
    });

    // reset demo
    const reset = () => {
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      if (history.replaceState) history.replaceState(null, '', location.pathname); else location.hash = '';
      location.reload();
    };
    $('#resetDemo').addEventListener('click', reset);

    // initial route
    const initial = location.hash.replace('#', '');
    showView(VIEWS.includes(initial) ? initial : 'panoramica', { fromHash: true, instant: true, noScroll: true });
    renderDashboard();
    document.addEventListener('antimo:change', renderDashboard);
  }

  // export per app
  window.Antimo = {
    ic, esc, SERVICES, SERVICE_MAP, BARBERS, BARBER_MAP, DAYS, DAY_MAP, SLOTS, state, saveState, emit,
    allRequests, pendingRequests, latestRequestFor, requestStatus, isBusy, isSlotAvailable, resolveBarber,
    fmtDaySlot, fmtDayLong, slotMinutes, toast, waLink, downloadICS, SAMPLE_APP_BOOKING
  };
  document.addEventListener('DOMContentLoaded', initCore);
})();
