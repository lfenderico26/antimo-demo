/* ============================================================
   Antimo Barberia — Demo interattiva · App cliente
   ============================================================ */
(function () {
  'use strict';
  const A = window.Antimo;
  const { ic, esc, SERVICES, SERVICE_MAP, BARBERS, BARBER_MAP, DAYS, DAY_MAP, SLOTS } = A;

  let app = { screen: 'home', book: null, panel: null };

  const STATUS_BAR = `<div class="ap-status"><span>9:41</span><span class="ap-status-r"><span>5G</span><i></i></span></div>`;

  /* ---------- Dati derivati ---------- */
  function buildUpcoming() {
    const list = [];
    const sMod = A.state.mods['sample-app'];
    if (sMod !== 'removed') {
      const loc = (sMod && typeof sMod === 'object') ? sMod : A.SAMPLE_APP_BOOKING;
      list.push(Object.assign({}, A.SAMPLE_APP_BOOKING, { dayId: loc.dayId, slot: loc.slot }));
    }
    A.state.bookings.forEach(b => {
      list.push({ key: b.id, serviceId: b.serviceId, barberId: b.barberId, dayId: b.dayId, slot: b.slot, price: b.price, dur: b.dur, source: b.source, sample: false, customer: b.customer });
    });
    const dayIdx = id => { const i = DAYS.findIndex(d => d.id === id); return i < 0 ? 99 : i; };
    list.sort((a, b) => dayIdx(a.dayId) - dayIdx(b.dayId) || A.slotMinutes(a.slot) - A.slotMinutes(b.slot));
    return list;
  }
  function appReqInfo(key) {
    const req = A.latestRequestFor(key);
    return { req, status: req ? A.requestStatus(req) : null };
  }
  function findBooking(key) { return buildUpcoming().find(b => b.key === key); }

  function statusLine(req, status) {
    if (!req) return '';
    let txt;
    if (status === 'approved') txt = req.type === 'move' ? 'Spostamento approvato dal salone' : 'Disdetta approvata dal salone';
    else if (status === 'rejected') txt = req.type === 'move' ? 'Spostamento rifiutato · l’appuntamento resta confermato' : 'Disdetta rifiutata · l’appuntamento resta confermato';
    else txt = req.type === 'move' ? 'Richiesta di spostamento inviata · in attesa di conferma dal salone' : 'Richiesta di disdetta inviata · in attesa di conferma dal salone';
    const icon = status === 'approved' ? 'check' : status === 'rejected' ? 'x' : 'clock';
    return `<div class="ap-status-line ${status || 'pending'}">${ic(icon)}<span>${txt}</span></div>`;
  }

  function tabbar(active) {
    return `<nav class="ap-tabbar" aria-label="App">
      <button type="button" data-ap="go-home" class="${active === 'home' ? 'on' : ''}">${ic('home')}<span>Home</span></button>
      <button type="button" data-ap="new-book" class="${active === 'book' ? 'on' : ''}">${ic('plus')}<span>Prenota</span></button>
      <button type="button" data-ap="go-reservations" class="${active === 'reservations' ? 'on' : ''} ap-tab-badge">${ic('calendar')}<span>Prenotazioni</span></button>
    </nav>`;
  }

  /* ---------- Home ---------- */
  function renderHome() {
    const upcoming = buildUpcoming();
    const next = upcoming[0];
    let nextHtml;
    if (next) {
      const svc = SERVICE_MAP[next.serviceId]; const barber = BARBER_MAP[next.barberId]; const day = DAY_MAP[next.dayId];
      const info = appReqInfo(next.key); const pending = info.status === 'pending';
      nextHtml = `<div class="ap-next">
        <div class="ap-next-top"><small>Prossimo appuntamento</small><span class="ap-pill"><i></i>${pending ? 'In attesa' : 'Confermato'}</span></div>
        <h3>${esc(svc.name)}</h3>
        <div class="ap-next-when">${ic('calendar')} ${day.long} · ore ${next.slot}</div>
        <div class="ap-next-barber"><img src="assets/images/team-${barber.id}.jpg" alt=""><span>Con <b>${barber.name}</b> · ${svc.dur} min</span><span class="price">€ ${svc.price}</span></div>
        <button type="button" class="ap-next-link" data-ap="go-reservations">Gestisci appuntamento ${ic('arrow-right')}</button>
      </div>`;
    } else {
      nextHtml = `<div class="ap-next">
        <div class="ap-next-top"><small>Prossimo appuntamento</small></div>
        <h3>Nessun appuntamento</h3>
        <div class="ap-next-when">Prenota il tuo prossimo taglio</div>
        <button type="button" class="ap-next-link" data-ap="new-book">Prenota ora ${ic('arrow-right')}</button>
      </div>`;
    }
    return `<div class="ap-screen">
      ${STATUS_BAR}
      <div class="ap-body">
        <div class="ap-hello"><div><small>Mercoledì 20 gennaio</small><h2>Ciao, Luca</h2></div><span class="ap-avatar">LB</span></div>
        ${nextHtml}
        ${next ? `<button type="button" class="ap-primary accent ap-home-cta" data-ap="new-book">${ic('plus')} Prenota un appuntamento</button>` : ''}
        <p class="ap-note ap-home-note">${ic('shield')} Prenotazione gratuita: paghi in salone.</p>
      </div>
      ${tabbar('home')}
    </div>`;
  }

  /* ---------- Prenotazioni ---------- */
  function renderPanel(b) {
    const p = app.panel; if (!p || p.key !== b.key) return '';
    if (p.mode === 'cancel') {
      return `<div class="ap-confirm-box">
        <p>Vuoi disdire questo appuntamento? La richiesta verrà inviata al salone per conferma.</p>
        <div class="ap-res-actions">
          <button type="button" class="ap-res-btn cancel" data-ap="close-panel">Torna indietro</button>
          <button type="button" class="ap-res-btn move" data-ap="send-cancel" data-key="${b.key}">Invia disdetta</button>
        </div>
      </div>`;
    }
    if (p.mode === 'move') {
      const day = DAY_MAP[p.dayId];
      const daysHtml = DAYS.map(d => {
        const any = SLOTS.some(s => !A.isBusy(b.barberId, d.id, s) && !(d.id === b.dayId && s === b.slot));
        return `<button type="button" class="ap-day ${p.dayId === d.id ? 'sel' : ''}" data-ap-day="${d.id}" ${any ? '' : 'disabled'}><span>${d.short}</span><b>${d.n}</b></button>`;
      }).join('');
      const slotsHtml = SLOTS.map(s => {
        const same = p.dayId === b.dayId && s === b.slot;
        const busy = A.isBusy(b.barberId, p.dayId, s);
        return `<button type="button" class="ap-slot ${p.slot === s ? 'sel' : ''}" data-ap-slot="${s}" ${busy || same ? 'disabled' : ''}>${s}</button>`;
      }).join('');
      return `<div class="ap-card-open">
        <div class="ap-group-label">Nuovo giorno</div>
        <div class="ap-days">${daysHtml}</div>
        <div class="ap-group-label">Nuovo orario · ${day.long}</div>
        <div class="ap-slots">${slotsHtml}</div>
        <div class="ap-res-actions" style="margin-top:10px">
          <button type="button" class="ap-res-btn cancel" data-ap="close-panel">Annulla</button>
          <button type="button" class="ap-res-btn move" data-ap="send-move" data-key="${b.key}" ${p.slot ? '' : 'disabled'}>Invia richiesta</button>
        </div>
      </div>`;
    }
    return '';
  }

  function renderReservations() {
    const upcoming = buildUpcoming();
    const cards = upcoming.map((b, i) => {
      const svc = SERVICE_MAP[b.serviceId]; const barber = BARBER_MAP[b.barberId]; const day = DAY_MAP[b.dayId];
      const info = appReqInfo(b.key); const pending = info.status === 'pending';
      const isPrimary = i === 0;
      const who = b.sample ? '' : `<div class="ap-res-who">${ic('user')} ${esc((b.customer && b.customer.name) || 'Cliente')} · ${b.source === 'dashboard' ? 'in salone' : 'online'}</div>`;
      return `<div class="ap-res-card ${isPrimary ? 'primary' : ''}" data-res-key="${b.key}">
        <div class="ap-res-top"><h3>${esc(svc.name)}</h3><span class="price">€ ${svc.price}</span></div>
        <div class="ap-res-when">${ic('calendar')} ${day.long} · ore ${b.slot}</div>
        ${who}
        <div class="ap-res-barber"><img src="assets/images/team-${barber.id}.jpg" alt=""><span>Con <b>${barber.name}</b> · ${svc.dur} min</span></div>
        <div class="ap-res-actions">
          <button type="button" class="ap-res-btn move" data-ap="open-move" data-key="${b.key}" ${pending ? 'disabled' : ''}>${ic('refresh')} Sposta</button>
          <button type="button" class="ap-res-btn cancel" data-ap="open-cancel" data-key="${b.key}" ${pending ? 'disabled' : ''}>${ic('x')} Disdici</button>
        </div>
        ${statusLine(info.req, info.status)}
        ${renderPanel(b)}
      </div>`;
    }).join('');
    const body = upcoming.length
      ? cards
      : `<div class="ap-empty">Nessun appuntamento in programma.</div><button type="button" class="ap-primary accent" data-ap="new-book">${ic('plus')} Prenota ora</button>`;
    return `<div class="ap-screen">
      ${STATUS_BAR}
      <div class="ap-body">
        <div class="ap-subhead"><h2>Le mie prenotazioni</h2><span>${upcoming.length} in programma</span></div>
        ${body}
        <p class="ap-note">${ic('bell')} Quando sposti o disdici, la richiesta arriva al salone e ricevi una notifica appena viene approvata.</p>
      </div>
      ${tabbar('reservations')}
    </div>`;
  }

  /* ---------- Prenotazione (dentro il telefono) ---------- */
  function freshBook(serviceId) {
    return { step: 1, serviceId: serviceId || null, barberId: null, dayId: '2027-01-21', slot: null, customer: { name: 'Luca Bianchi', phone: '' }, confirmed: null };
  }
  function openBook(serviceId) {
    app.screen = 'book'; app.book = freshBook(serviceId); app.panel = null; renderApp();
  }

  function renderBookFlow() {
    const b = app.book;
    if (!b) { app.screen = 'home'; return renderHome(); }

    if (b.confirmed) {
      const c = b.confirmed; const svc = SERVICE_MAP[c.serviceId]; const barber = BARBER_MAP[c.barberId]; const day = DAY_MAP[c.dayId];
      return `<div class="ap-flow">
        ${STATUS_BAR}
        <div class="ap-flow-body" style="padding-top:8px">
          <div class="ap-success">
            <div class="ap-check">${ic('check')}</div>
            <h2>Fatto,<br>ci vediamo!</h2>
            <p>La prenotazione è confermata. Ti invieremo una notifica push il giorno prima.</p>
            <div class="ap-summary">
              <div class="ap-srow"><span>Servizio</span><b>${esc(svc.name)}</b></div>
              <div class="ap-srow"><span>Quando</span><b>${day.long} · ${c.slot}</b></div>
              <div class="ap-srow"><span>Barbiere</span><b>${barber.name}</b></div>
              <div class="ap-srow total"><span>Totale in salone</span><b>€ ${svc.price}</b></div>
            </div>
            <button type="button" class="ap-primary" data-apb-action="done-reservations">Vedi le mie prenotazioni ${ic('arrow-right')}</button>
            <button type="button" class="ap-primary ghost" data-apb-action="done-home" style="margin-top:8px">Torna alla home</button>
          </div>
        </div>
      </div>`;
    }

    const step = b.step;
    const titles = ['', 'Prenota', 'Scegli il barbiere', 'Quando vuoi venire?', 'Conferma i dettagli'];
    let bodyHtml = '', footHtml = '';

    if (step === 1) {
      bodyHtml = `<h2 class="ap-h">Cosa facciamo <em>oggi?</em></h2><p class="ap-sub">Scegli il servizio. Prezzo e durata sono sempre indicati.</p>
        <div class="ap-options">${SERVICES.map(s => `<button type="button" class="ap-option ${b.serviceId === s.id ? 'sel' : ''}" data-apb-service="${s.id}"><span class="ao-ic">${ic(s.icon)}</span><span><strong>${esc(s.name)}${s.tag ? `<span class="tag-mini">TOP</span>` : ''}</strong><small>${s.dur} min · ${esc(s.desc)}</small></span><span class="ao-price">€ ${s.price}</span></button>`).join('')}</div>`;
      footHtml = `<button type="button" class="ap-primary" data-apb-action="next" ${b.serviceId ? '' : 'disabled'}>Continua ${ic('arrow-right')}</button>`;
    } else if (step === 2) {
      bodyHtml = `<h2 class="ap-h">Con chi vuoi <em>sederti?</em></h2><p class="ap-sub">Scegli il tuo barbiere di fiducia, oppure lascia che ti assegniamo il primo disponibile.</p>
        <div class="ap-barbers">${BARBERS.map(bb => `<button type="button" class="ap-barber ${b.barberId === bb.id ? 'sel' : ''}" data-apb-barber="${bb.id}"><img src="assets/images/team-${bb.id}.jpg" alt="${bb.name}"><strong>${bb.name}</strong><span>${bb.role}</span></button>`).join('')}</div>
        <div class="ap-options" style="margin-top:8px"><button type="button" class="ap-option ${b.barberId === 'any' ? 'sel' : ''}" data-apb-barber="any"><span class="ao-ic">${ic('sparkles')}</span><span><strong>Nessuna preferenza</strong><small>Il primo barbiere libero all’orario scelto.</small></span></button></div>`;
      footHtml = `<button type="button" class="ap-primary" data-apb-action="next" ${b.barberId ? '' : 'disabled'}>Continua ${ic('arrow-right')}</button>`;
    } else if (step === 3) {
      const day = DAY_MAP[b.dayId];
      bodyHtml = `<h2 class="ap-h">Quando ti <em>aspetto?</em></h2><p class="ap-sub">Orari aggiornati in tempo reale. Quelli barrati sono già occupati.</p>
        <div class="ap-days">${DAYS.map(d => `<button type="button" class="ap-day ${b.dayId === d.id ? 'sel' : ''}" data-apb-day="${d.id}"><span>${d.short}</span><b>${d.n}</b></button>`).join('')}</div>
        <div class="ap-group-label">Orari liberi · ${day.long}</div>
        <div class="ap-slots">${SLOTS.map(s => `<button type="button" class="ap-slot ${b.slot === s ? 'sel' : ''}" data-apb-slot="${s}" ${A.isSlotAvailable(b.barberId || 'any', b.dayId, s) ? '' : 'disabled'}>${s}</button>`).join('')}</div>
        <p class="ap-note">${ic('shield')} La prenotazione è gratuita: paghi in salone.</p>`;
      footHtml = `<button type="button" class="ap-primary" data-apb-action="next" ${b.slot ? '' : 'disabled'}>Continua ${ic('arrow-right')}</button>`;
    } else if (step === 4) {
      const svc = SERVICE_MAP[b.serviceId]; const barber = A.resolveBarber(b.barberId, b.dayId, b.slot); const day = DAY_MAP[b.dayId];
      bodyHtml = `<h2 class="ap-h">Tutto <em>qui?</em></h2><p class="ap-sub">Controlla i dettagli e conferma: ci pensiamo noi al resto.</p>
        <div class="ap-summary">
          <div class="ap-srow"><span>Servizio</span><b>${esc(svc.name)} · ${svc.dur} min</b></div>
          <div class="ap-srow"><span>Quando</span><b>${day.short} ${day.n} gen · ore ${b.slot}</b></div>
          <div class="ap-srow"><span>Barbiere</span><b>${barber.name}</b></div>
          <div class="ap-srow total"><span>Totale in salone</span><b>€ ${svc.price}</b></div>
        </div>
        <label class="ap-input-label"><span>Nome e cognome</span><input id="apName" type="text" value="${esc(b.customer.name)}" autocomplete="name"></label>
        <p class="ap-note">${ic('bell')} Ti invieremo una notifica push il giorno prima dell’appuntamento.</p>`;
      footHtml = `<button type="button" class="ap-primary accent" data-apb-action="confirm">${ic('check')} Conferma prenotazione</button>`;
    }

    return `<div class="ap-flow">
      <div class="ap-flow-head">
        <button type="button" class="ap-back" data-apb-action="back" aria-label="Indietro">${ic('arrow-left')}</button>
        <div class="ap-flow-title"><small>App cliente</small><strong>${titles[step]}</strong></div>
        <span class="ap-flow-step">${step}/4</span>
      </div>
      <div class="ap-flow-progress">${[1, 2, 3, 4].map(n => `<span class="${n <= step ? 'on' : ''}"></span>`).join('')}</div>
      <div class="ap-flow-body">${bodyHtml}</div>
      <div class="ap-flow-foot">${footHtml}</div>
    </div>`;
  }

  function confirmAppBooking() {
    const b = app.book; if (!b) return;
    const svc = SERVICE_MAP[b.serviceId]; const barber = A.resolveBarber(b.barberId, b.dayId, b.slot);
    const booking = {
      id: 'b_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      code: 'ANT-' + Math.floor(1000 + Math.random() * 9000),
      serviceId: svc.id, barberId: barber.id, dayId: b.dayId, slot: b.slot, price: svc.price, dur: svc.dur,
      customer: { name: (b.customer.name || 'Luca Bianchi').trim(), phone: b.customer.phone || '' },
      source: 'app', createdAt: Date.now()
    };
    A.state.bookings.push(booking); A.saveState();
    b.confirmed = booking;
    renderApp(); A.emit();
    A.toast('Prenotazione confermata · promemoria push attivo');
  }

  function createAppRequest(booking, type, to) {
    const svc = SERVICE_MAP[booking.serviceId];
    const req = {
      id: 'r_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      name: booking.customer && booking.customer.name ? booking.customer.name : 'Luca Bianchi',
      initials: 'LB', tone: 'warm', service: svc.name, barberId: booking.barberId, type,
      from: { dayId: booking.dayId, slot: booking.slot }, when: 'Adesso', source: 'app', bookingKey: booking.key
    };
    if (type === 'move') req.to = to; else req.reason = 'Impegno sopraggiunto';
    A.state.requests.push(req);
    A.saveState();
  }

  /* ---------- Render & eventi ---------- */
  function revealCard(key) {
    const el = document.getElementById('appScreen'); if (!el) return;
    const card = el.querySelector(`[data-res-key="${key}"]`);
    const body = el.querySelector('.ap-body');
    if (!card || !body) return;
    requestAnimationFrame(() => {
      const bottom = card.offsetTop + card.offsetHeight;
      if (bottom > body.scrollTop + body.clientHeight || card.offsetTop < body.scrollTop) {
        body.scrollTop = Math.max(0, Math.min(card.offsetTop - 8, bottom - body.clientHeight + 12));
      }
    });
  }

  function renderApp() {
    const el = document.getElementById('appScreen'); if (!el) return;
    let html;
    if (app.screen === 'book') html = renderBookFlow();
    else if (app.screen === 'reservations') html = renderReservations();
    else html = renderHome();
    el.innerHTML = html;
    if (app.screen === 'reservations' && app.panel) {
      const card = el.querySelector(`[data-res-key="${app.panel.key}"]`);
      const panel = card && card.querySelector('.ap-confirm-box, .ap-card-open');
      if (card && panel) {
        requestAnimationFrame(() => {
          const body = el.querySelector('.ap-body');
          if (!body) return;
          const top = card.offsetTop - 8;
          const panelBottom = card.offsetTop + card.offsetHeight;
          if (top < body.scrollTop || panelBottom > body.scrollTop + body.clientHeight) {
            body.scrollTop = Math.max(0, Math.min(top, panelBottom - body.clientHeight + 12));
          }
        });
      }
    }
  }

  function handleClick(e) {
    const target = e.target.closest('[data-ap],[data-ap-book],[data-ap-day],[data-ap-slot],[data-apb-service],[data-apb-barber],[data-apb-day],[data-apb-slot],[data-apb-action]');
    if (!target) return;

    // flow booking
    if (target.dataset.apbService !== undefined) { app.book.serviceId = target.dataset.apbService; renderApp(); return; }
    if (target.dataset.apbBarber !== undefined) {
      app.book.barberId = target.dataset.apbBarber;
      if (app.book.slot && !A.isSlotAvailable(app.book.barberId, app.book.dayId, app.book.slot)) app.book.slot = null;
      renderApp(); return;
    }
    if (target.dataset.apbDay !== undefined) {
      app.book.dayId = target.dataset.apbDay;
      if (app.book.slot && !A.isSlotAvailable(app.book.barberId || 'any', app.book.dayId, app.book.slot)) app.book.slot = null;
      renderApp(); return;
    }
    if (target.dataset.apbSlot !== undefined) { if (target.disabled) return; app.book.slot = target.dataset.apbSlot; renderApp(); return; }
    if (target.dataset.apbAction) {
      const act = target.dataset.apbAction;
      if (act === 'back') {
        if (app.book.step > 1) { app.book.step--; renderApp(); }
        else { app.screen = 'home'; app.book = null; renderApp(); }
      } else if (act === 'next') {
        const b = app.book; if (!b) return;
        if (b.step === 1 && !b.serviceId) return;
        if (b.step === 2 && !b.barberId) return;
        if (b.step === 3 && !b.slot) return;
        if (b.step < 4) { b.step++; renderApp(); }
      } else if (act === 'confirm') { confirmAppBooking(); }
      else if (act === 'done-reservations') { app.screen = 'reservations'; app.book = null; renderApp(); }
      else if (act === 'done-home') { app.screen = 'home'; app.book = null; renderApp(); }
      return;
    }

    // app shortcuts / reservations
    if (target.dataset.apBook) { openBook(target.dataset.apBook); return; }
    if (target.dataset.apDay) {
      if (target.disabled || !app.panel) return;
      app.panel.dayId = target.dataset.apDay; app.panel.slot = null; renderApp(); return;
    }
    if (target.dataset.apSlot) {
      if (target.disabled || !app.panel) return;
      app.panel.slot = target.dataset.apSlot; renderApp(); return;
    }
    const act = target.dataset.ap;
    if (act === 'go-home') { app.screen = 'home'; app.panel = null; app.book = null; renderApp(); }
    else if (act === 'go-reservations') { app.screen = 'reservations'; app.panel = null; app.book = null; renderApp(); }
    else if (act === 'new-book') { openBook(null); }
    else if (act === 'open-move') {
      const b = findBooking(target.dataset.key); if (!b) return;
      app.panel = { key: b.key, mode: 'move', dayId: b.dayId, slot: null }; renderApp();
    } else if (act === 'open-cancel') {
      const b = findBooking(target.dataset.key); if (!b) return;
      app.panel = { key: b.key, mode: 'cancel' }; renderApp();
    } else if (act === 'close-panel') { app.panel = null; renderApp(); }
    else if (act === 'send-move') {
      const b = findBooking(target.dataset.key); const p = app.panel; if (!b || !p || !p.slot) return;
      createAppRequest(b, 'move', { dayId: p.dayId, slot: p.slot });
      app.panel = null; renderApp(); A.emit();
      revealCard(b.key);
      A.toast('Richiesta di spostamento inviata al salone');
    } else if (act === 'send-cancel') {
      const b = findBooking(target.dataset.key); if (!b) return;
      createAppRequest(b, 'cancel');
      app.panel = null; renderApp(); A.emit();
      revealCard(b.key);
      A.toast('Richiesta di disdetta inviata al salone');
    }
  }

  function initApp() {
    const el = document.getElementById('appScreen'); if (!el) return;
    el.addEventListener('click', handleClick);
    el.addEventListener('input', e => {
      if (!app.book) return;
      if (e.target.id === 'apName') app.book.customer.name = e.target.value;
    });
    const reset = document.getElementById('appReset');
    if (reset) reset.addEventListener('click', () => {
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && k.indexOf('antimo_demo_') === 0) localStorage.removeItem(k);
        }
      } catch (e) { /* ignore */ }
      location.reload();
    });
    document.addEventListener('antimo:change', renderApp);
    renderApp();
  }

  document.addEventListener('DOMContentLoaded', initApp);
})();
