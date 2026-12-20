# PathVision

AI-powered smart-city platform (hackathon build): Explorer map, AI analysis, citizen reports, dashboard, datasets, solutions, community.

## Run on your computer (VS Code, no coding needed)
1. Install Node.js (LTS) from https://nodejs.org
2. Unzip, then in VS Code: File → Open Folder → `pathvision`
3. Terminal → New Terminal, then run:
   ```
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

## Turn on real AI (optional, free)
1. Get a free key at https://aistudio.google.com/apikey
2. Copy `.env.example` to a new file named `.env`; paste the key after `GEMINI_API_KEY=`
3. Stop (Ctrl+C) and run `npm run dev` again. The key stays on the server only.
Without a key, AI pages show a clearly labelled DEMO mode.

## What is real vs demo
- REAL: Open-Meteo air/weather, OpenStreetMap + Overpass layers, Nominatim search, World Bank charts, Gemini AI (with key).
- With Supabase: real auth, shared reports and photos, DB-enforced admin role, leaderboard. Without it: browser-only demo mode with passcode admin (`admin123`).
- NOT INTEGRATED: data.gov.in, CPCB, OpenAQ, NASA, Kaggle (see Datasets page).

## Supabase (real accounts, shared reports, admin role, leaderboard)
See SUPABASE_SETUP.md. Without keys the app falls back to browser-only demo mode.

## Deploy
Frontend: Vercel/Netlify (`npm run build`, folder `dist`). Backend `server/index.js`: Render free tier; set GEMINI_API_KEY there and point `/api` to it.
