# Bengkel Finder

Papan nama bengkel Jakarta: satu daftar, bengkel yang jaga darurat di atas, satu tombol WhatsApp.

![Papan nama bengkel di Bengkel Finder](public/readme/hero.png)

## What it does

- **Papan darurat** — the first shop flagged `is_emergency_ready` is painted on the big red plate
  at the top, with one button that opens its WhatsApp (or a Maps search when no number is stored).
- **Papan cuaca** — reads BMKG's public forecast page; when that page answers without data it asks
  Open-Meteo for the Jakarta point, so the board still shows today's condition, a rain hint and
  three days of temperature and humidity.
- **Daftar bengkel** — ten plates: name, address, specialisation and status, each with WhatsApp and
  Rute actions. Emergency-ready shops come first, then alphabetical.

## How to run

```bash
npm ci
npm run build
npx next start -p 3116   # http://localhost:3116
```

`DATABASE_URL` is optional. With it set, the list comes from Postgres through Neon's serverless
driver. Without it, the app falls back to ten sample rows in `src/lib/seed.ts` and the footer says
the data is sample data, so a fresh clone builds and runs.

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

- No database is provisioned in this checkout. The seed rows stand in, and their WhatsApp numbers
  are placeholders in the unassigned `62800` range.
- Distance is not measured. There is no geolocation and no routing, so the plate says "Jarak belum
  diukur" rather than inventing a number; Rute opens a Google Maps search for name plus address.
- BMKG's site now ships a client-rendered page with no forecast markup, so the HTML parser usually
  finds nothing and Open-Meteo answers instead. The source line on the board names whichever source
  replied.
