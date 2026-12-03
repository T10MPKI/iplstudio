# iplstudio

A real-time multiplayer IPL 2027 mega auction for you and up to nine friends, live at [iplstudio.in](https://iplstudio.in).

## What's in it

- **344-player register** across 8 sets, with IPL 2027 retentions and trades, three-tab career stats and live bios.
- **Live bidding** with the official increment slabs (+5L under ₹1 Cr, +10L to ₹2 Cr, +20L to ₹5 Cr, +25L above), a host-set bid timer, pass or withdraw, and undo.
- **Squad rules enforced on the server:** 18–25 players, max 8 overseas (4 in the XI), and ₹30L held back per open slot.
- **Accelerated round** with up to 10 nominations per team, plus multi-day pause and resume (rooms kept for 14 days).
- **Trade desk → match sheet (11 + 4 impact + captain, batting order, bowling phases) → AI-scored standings** on three leaderboards.
- Manager profiles, a trophy table, a stats centre, room chat, a Discord voice link and AI managers for open teams.

## Run it locally

```bash
npm install
npm start
```

Open http://localhost:3000. Without `DATABASE_URL`, accounts and rooms are saved to `data/*.json`.

## Deploy on Render

1. On render.com choose **New → Blueprint** and pick this repository. Render reads `render.yaml`.
2. Optional but recommended: create a free Render Postgres database and paste its **Internal Database URL** into `DATABASE_URL`. Without it, accounts are lost whenever the free service restarts.
3. Optional: set `GOOGLE_CLIENT_ID` to enable Google sign-in.
4. Add `iplstudio.in` under **Settings → Custom Domains** and create the DNS record Render shows you.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `AUTH_SECRET` | Yes (auto-generated) | Signs login tokens |
| `DATABASE_URL` | Recommended | Postgres for accounts and saved rooms |
| `GOOGLE_CLIENT_ID` | Optional | Google sign-in |
| `PORT` | Set by Render | HTTP port |

## Layout

```
server.js          Express + Socket.IO server and the whole rules engine
data/players.js    The 344-player register and 2027 purses
public/app.js      Game client: sockets, every screen and control
public/style.css   Base component styles
public/site.css    iplstudio design layer and home page
public/site.js     Home page, menu drawer and shortcuts
public/index.html  Page markup
```

Designed & developed by T-10MPKI. Fan-made simulator, not affiliated with the IPL or the BCCI. No real money.
