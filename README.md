# Bengkel Finder

Find a motorcycle or car workshop in Jakarta, fast: emergency-ready shops at
the top, BMKG weather on the page so a rainy ride changes the plan, and a
one-tap WhatsApp or Maps route.

## What it does

- **Emergency panel** — picks the first shop flagged `is_emergency_ready` and
  links straight to WhatsApp, or to a Maps search when no number is stored.
- **Weather strip** — reads the BMKG public forecast page and prints the
  current condition plus a rain hint; every forecast card shows temperature and
  humidity.
- **Workshop list** — name, address, specialisation tags and status, each with
  WhatsApp and Route actions.

## How to run

This app reads from a Postgres database through Neon's serverless driver, so it
needs a connection string before it will build or start:

```bash
# .env.local
DATABASE_URL=postgres://user:password@host/dbname?sslmode=require

npm ci
npm run dev      # http://localhost:3000
npm run build
```

Expected schema:

```sql
create table bengkel (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialization text[] not null default '{}',
  address text not null,
  is_emergency_ready boolean not null default false,
  contact_wa text
);
```

## Honest status

- **No database is provisioned.** `DATABASE_URL` is unset in this checkout, so
  `npm run build` stops at page-data collection with `No database connection
  string was provided to neon()`. Type checking (`npx tsc --noEmit`) passes;
  the build has not been verified end to end.
- Weather comes from scraping the public BMKG page, not an API. If the markup
  changes the parser falls back to a placeholder forecast and says so on screen.
- Distance is hard-coded to `–`. There is no geolocation and no routing; the
  Route button opens a Google Maps search for the shop name plus address.
- The list is capped at ten shops ordered by emergency readiness, then name.
