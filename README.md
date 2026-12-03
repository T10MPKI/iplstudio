# IPL Studio

A real-time multiplayer IPL 2027 mega auction for you and up to nine friends — live at [iplstudio.in](https://iplstudio.in).

- **333 players** across 8 sets, drawn in random order inside each set
- **Real IPL bid slabs:** +₹5L up to ₹1 Cr, +₹10L to ₹2 Cr, +₹20L to ₹5 Cr, +₹25L above
- **Squad rules:** 18–25 players, max 8 overseas, ₹30L held back for every open slot up to the minimum
- **Pass or sit out** on any player; if everyone passes with no bid, the player goes unsold
- **Accelerated round** from each team's shortlist of up to 10 unsold players
- **Trade window**, then a **match sheet** (11 starters, 4 impact players, batting order, bowling phases)
- **Final standings** scored out of 100 (60% playing XII, 40% squad depth and value)
- AI managers for open franchises, room chat, Discord voice link, light and dark themes

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000/room.

## Deploy on Render

1. Push this repo to GitHub.
2. On [render.com](https://render.com): **New → Blueprint**, pick this repo. `render.yaml` sets up the web service and generates a random `AUTH_SECRET`.
3. Optional: set `GOOGLE_CLIENT_ID` to enable "Continue with Google".
4. Point `iplstudio.in` at the service under **Settings → Custom Domains**.

## Environment variables

| Name | Purpose |
| --- | --- |
| `PORT` | Port to listen on (Render sets this) |
| `AUTH_SECRET` | Signs login tokens. Always set this in production. |
| `GOOGLE_CLIENT_ID` | Enables Google sign-in (optional) |

## Project layout

```
server.js          Express + Socket.IO server: rooms, bidding rules, AI managers, trades, ratings
data/players.js    The 333-player register and set names
public/index.html  Page markup
public/studio.css  Design system
public/studio.js   Home page: menu, franchise grid, player carousel
public/app.js      Game client: sockets, auction screens, trades, match sheet, standings
```

## Known limits

Accounts are saved to `data/users.json` on disk. Render's free plan wipes the disk on every deploy or restart, so accounts reset. Use a paid disk or a database to keep them.

Fan-made. Not affiliated with the IPL or BCCI.
