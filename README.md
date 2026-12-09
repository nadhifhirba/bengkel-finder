# Bengkel Tangan

Dinding papan bengkel Jakarta. Merah siaga darurat, biru buka sekarang, kuning sudah tutup; satu ketukan ke WhatsApp.

![Dinding papan Bengkel Tangan](public/readme/hero.png)

## What it does

- **Cari bengkel** — search by name, area or specialty, filter to emergency-ready or open-now shops,
  and turn on location to sort by distance.
- **Papan nama** — ten shops as sign plates whose colour is the status: tomato for emergency-ready,
  cobalt for open now, mustard for closed. The colour counters at the top are the filters.
- **Papan cuaca** — a one-line Jakarta forecast strip from BMKG, with an Open-Meteo fallback.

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
