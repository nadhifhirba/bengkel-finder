# AGENTS — Bengkel Finder (Rain-Aware)

## 🤖 Swarm Roles
- **InfraAgent**: Manage Neon Postgres & PostGIS schema.
- **FrontendAgent**: Build Next.js App Router components.
- **DataAgent**: Import flood map coordinates & Bengkel data.
- **WeatherAgent**: BMKG-ID API integration.

## 📝 Quest Log
- [x] Provision `bengkel-db` on Neon (InfraAgent)
- [x] Initialize schema with PostGIS (InfraAgent)
- [x] Scaffold Next.js project (FrontendAgent)
- [ ] Implement "Bantu Gue!" Emergency UI (FrontendAgent)
- [ ] Import Jakarta Flood Map polygons (DataAgent)
- [ ] Create BMKG-ID weather polling service (WeatherAgent)
