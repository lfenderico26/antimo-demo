# Antimo Barberia — Mockup proposta di prodotto

Mockup ad alta fedeltà per una nuova barberia: sito web, app cliente e dashboard del titolare. Tutti i contenuti (nomi, prezzi, orari, recensioni, appuntamenti) sono **di esempio**.

## Demo interattiva online

**Link da inviare al cliente: <https://lfenderico26.github.io/antimo-demo/>**

Single-page app statica e responsive (PC e telefono) pubblicata con GitHub Pages dalla cartella `docs/` del repo pubblico `lfenderico26/antimo-demo`. All’apertura si entra direttamente nel **sito web**; tre tab in alto (o in basso su telefono) permettono di passare da una parte all’altra:

| Sezione | Cosa si può provare |
| --- | --- |
| `#sito` (predefinita) | Landing completa a tutta pagina: hero, servizi, come funziona, download app (App Store / Google Play, pulsanti demo), team, salone, recensioni, FAQ, contatti e orari; prenotazione in 4 step (servizio → barbiere → giorno/ora → conferma) e `.ics` |
| `#app` | Telefono del cliente al centro, home essenziale: prossimo appuntamento, nuova prenotazione in 4 step, sposta o disdici; le richieste arrivano in dashboard |
| `#dashboard` | Agenda per barbiere con selettore giorni, KPI dinamici, Approva/Rifiuta richieste, ferie e disponibilità, nuova prenotazione |

- Sorgenti demo: `docs/index.html`, `docs/demo.css`, `docs/tokens.css`, `docs/demo-core.js`, `docs/demo-app.js`, `docs/assets/`. La demo non dipende da `src/`.
- Lo stato della demo è salvato in `localStorage` (chiave `antimo_demo_v5`); il pulsante "Ricomincia demo" lo azzera.
- Dati, prezzi, nomi, recensioni e orari sono tutti di esempio. I pulsanti App Store / Google Play sono segnaposto demo (mostrano un avviso, nessun download reale).
- Nessuna integrazione WhatsApp: la demo non usa WhatsApp né link `wa.me`.

### Video demo (verticali, per il telefono)

Clip brevi mute con didascalie, pensate per essere inviate su WhatsApp insieme al link. Disponibili in `videos/` e pubblicate anche online.

- **Pagina download da telefono:** <https://lfenderico26.github.io/antimo-demo/video.html> (anteprime, pulsanti “Scarica video” e ZIP unico)
- **ZIP con tutti e 3 i video:** <https://lfenderico26.github.io/antimo-demo/videos/antimo-demo-video.zip>

| Video | Durata | Cosa mostra | Link diretto |
| --- | --- | --- | --- |
| `antimo-demo-01-sito-web.mp4` | 27 s | Landing completa e prenotazione in 4 passi dal sito | <https://lfenderico26.github.io/antimo-demo/videos/antimo-demo-01-sito-web.mp4> |
| `antimo-demo-02-app-cliente.mp4` | 26 s | App cliente: nuova prenotazione, spostamento e richiesta inviata al salone | <https://lfenderico26.github.io/antimo-demo/videos/antimo-demo-02-app-cliente.mp4> |
| `antimo-demo-03-dashboard.mp4` | 18 s | Dashboard: agenda, approvazione di spostamento e disdetta, ferie | <https://lfenderico26.github.io/antimo-demo/videos/antimo-demo-03-dashboard.mp4> |

### Pubblicare / aggiornare la demo

```bash
git add -A && git commit -m "Aggiorna demo" && git push
```

GitHub Pages è configurato su `main` / cartella `/docs`: ogni push aggiorna <https://lfenderico26.github.io/antimo-demo/>.

## Deliverable

| File | Contenuto |
| --- | --- |
| `mockups/Antimo-Mockup.pdf` | Presentazione PDF (5 slide, 16:10) pronta da inviare al cliente |
| `mockups/05-overview.png` | Board riassuntiva con i tre prodotti |
| `mockups/01-landing-hero.png` | Sito web — hero above the fold |
| `mockups/02-landing-full.png` | Sito web — pagina completa |
| `mockups/03-app-cliente.png` | App cliente — 3 schermate (Home, Prenotazione, Le mie prenotazioni) |
| `mockups/04-dashboard.png` | Dashboard titolare — agenda, richieste, ferie e disponibilità |
| `mockups/06-come-funziona.png` | Slide di sintesi del flusso in 5 momenti |
| `assets/exports/*.png` | Schermate singole dell'app (672×1452) |

## Struttura sorgenti

- `src/tokens.css` — design system: palette (`#17130f`, `#f3ede3`, `#fbf8f2`, arancio `#d75a2b`), font locali, bottoni, pill, brand.
- `src/landing.html` — landing page completa.
- `src/app.html` — board app cliente con tre telefoni.
- `src/dashboard.html` — dashboard titolare 1600×1000.
- `src/overview.html` — board panoramica con i tre deliverable.
- `src/deck.html` — composizione delle 5 slide per il PDF.
- `assets/fonts/` — Instrument Serif e Manrope (locali).
- `assets/images/` — fotografie Unsplash scaricate in locale.

## Rigenerare gli output

```bash
node scripts/screenshot.mjs                 # tutti i PNG in mockups/
node scripts/screenshot.mjs dashboard       # solo un job (landing-hero, landing-full, app, dashboard, overview)
node scripts/export-screens.mjs             # schermate singole app in assets/exports/
node scripts/export-pdf.mjs                 # slide 06 + mockups/Antimo-Mockup.pdf
```

Gli script usano Playwright Chromium (percorso assoluto configurato in testa ai file).
