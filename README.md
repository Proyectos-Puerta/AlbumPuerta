# Álbum Digital — Puerta 18

Digital sticker album (PWA) for the Puerta 18 end-of-year exhibition. Visitors scan the QR code on each project table, unlock its collectible card ("cromo"), read its story ("La Vuelta de Tuerca") and claim a final reward once the album is complete.

**Live app:** https://album-puerta.vercel.app

No accounts, no logins: progress is stored only on the visitor's phone (`localStorage`), and the app works offline once loaded.

## Routes

| Path | What it does |
|---|---|
| `/` | The album |
| `/scan?t=<token>` | Unlocks the stand with that token (this is the URL inside each QR code) |
| `/scanner` | In-app QR camera scanner |
| `/staff-validador` | Staff screen that validates a visitor's reward QR |

## Running locally

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # type-check + production build
pnpm lint
```

The telemetry and reward endpoints (`api/`) need a `DATABASE_URL`; see `.env.example`. The album itself works without it.

## Test mode

### Local dev mode (debug buttons)

Running `pnpm dev` shows a **`dev:`** toolbar under the album grid with two buttons:

- **`[ RESET 0% ]`**: clears all progress (`resetProgress()`).
- **`[ UNLOCK 100% ]`**: unlocks every card at once, to test the completed album and the reward flow.

These buttons only exist in dev mode; they are not included in the production build.

To test on a phone on the same Wi-Fi network, run `pnpm dev --host` and open the "Network" URL Vite prints. The camera scanner needs HTTPS, so over plain `http://` on the LAN, unlock cards with `/scan?t=<token>` links instead (see below).

### Testing on the live site

The deployed app has no debug buttons. To test it:

- **Unlock a card without its printed QR:** open `https://album-puerta.vercel.app/scan?t=<token>`, using a `hashToken` from [`src/data/stands.json`](src/data/stands.json).
- **Start over:** clear the site's data in the browser (site settings → clear storage), or use a private/incognito window, which starts with an empty album.

Note that scans on the live site send real telemetry, so test visits are counted in the metrics.

## Project data

- Stands: [`src/data/stands.json`](src/data/stands.json). Each stand has an `id`, a `hashToken` (the code in its QR), texts, `imageUrl` and `themeColor`.
- Card artwork: `public/images/stands/`.
- Printable QR codes: `node scripts/generate-qrs.js` writes one PNG per stand to `docs/qr/` (e.g. `01-futbol-en-senas.png`, numbered like the cards). Re-run it whenever `stands.json` changes.
