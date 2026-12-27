# Mobile app demos

Two mobile-first web app demos by Bohdan Slipak ([slipakdev.site](https://slipakdev.site)).

| App | What it does |
|---|---|
| [Lira](lira/) | Personal AI assistant demo: chat by text or voice, reminders and calendar from natural language (UA/EN), tasks & shopping list, morning/evening briefs, conflict warnings |
| [Arcana](app/) | Tarot × numerology app (React + TypeScript, Vite build), content from WordPress REST API; live at numberarcana.com/app |
| [Forma](forma/) | Gym & nutrition: profile (age, weight, height, goal), calorie & macro targets, weekly program, workout mode with sets/weights, food diary, weight progress |
| [Kopiyka](kopiyka/) | Personal finance: cards with balances, expenses & income, monthly budget, collapsible day-by-day transactions, analytics, demo bank connection |

Both apps support Ukrainian and English, light and dark themes.

## Data storage

- **Cloud mode (Supabase):** when `config.js` has a Supabase URL and anon key, sign-up and log-in use Supabase Auth and each user's data is saved in Postgres (`app_data` table, protected by Row Level Security). "Delete account" removes the auth user and all their data.
- **Local mode:** with `config.js` empty, everything stays in the browser (localStorage, salted SHA-256 password hashes).
- **Demo login** always runs locally, so visitors can't change each other's demo data. Test accounts: `demo@forma.app / demo1234`, `demo@kopiyka.app / demo1234`.

## Supabase setup

1. Create a project at supabase.com.
2. SQL Editor → paste `supabase.sql` → Run.
3. Project Settings → API → copy the Project URL and the anon public key into `config.js`.
4. Optional: Authentication → Providers → Email → turn off "Confirm email" so new users can log in right away.

## Run locally

Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## Deploy

Static site, no build step. On Vercel: import the repo, Framework Preset "Other", deploy.
