# STITCH — Bengkel Finder (Rain-Aware)

## 🏗️ Technical Architecture
- **Framework**: Next.js (App Router)
- **Database**: Neon Postgres (with PostGIS)
- **Styling**: Vanilla CSS / Jakarta Vibe
- **APIs**: BMKG-ID, Google Maps, WhatsApp-Go

## 🎯 Immediate Quests
1. **Infra**: Provision Neon Postgres `bengkel-db` [COMPLETED]
2. **Schema**: Initialize core tables (bengkel, status, alerts) [COMPLETED]
3. **Scaffold**: Initialize Next.js project structure
4. **Data**: Import Jakarta flood-prone zone coordinates
5. **Weather**: Implement BMKG-ID API connector

## 🛠️ Tools
- `@neondatabase/serverless`
- `lucide-react`
- `framer-motion`
