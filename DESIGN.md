# PRD — Bengkel Finder
**Reliable Emergency Assistance for Jakarta's Road Warriors**

---

## 1. Executive Summary
**Bengkel Finder** is a location-based service designed to help motorists in Jakarta and surrounding areas find reliable repair shops (Bengkel) quickly, especially during emergencies. It focuses on crowdsourced reliability data, specific specialization (e.g., Vespa, Japanese bikes, European cars), and real-time availability.

## 2. Core Value Proposition
- **Emergency Focus:** "Bantu Gue!" (Help Me!) button for immediate assistance within a 5km radius.
- **Specialization First:** Search by vehicle brand or specific problem (e.g., "Ban Bocor," "Ganti Oli").
- **Community Trust:** Reviews focused on price transparency and mechanical skill.

## 3. Feature Architecture

### Tier 1 — Search & Map (MVP)
- **Live Map View:** See nearby bengkel with specialization icons.
- **Shop Profiles:** Operating hours, contact info (WhatsApp/Call), and vehicle specializations.
- **Quick Assistance:** One-tap navigation via Google Maps or Waze.

### Tier 2 — Booking & Estimates
- **Service Booking:** Schedule routine maintenance (Service Rutin).
- **Price Estimator:** Get a ballpark figure for common repairs based on community data.
- **Bengkel Status:** See if a shop is currently "Busy" or "Available" via live crowdsourced data.

### Tier 3 — Ownership & Ecosystem
- **Vehicle Logbook:** Track your own service history and receive "Time for Service" alerts.
- **Bengkel Owner Dashboard:** Allow shop owners to manage their profiles and respond to reviews.
- **Spare Part Marketplace:** Direct links to local Tokopedia/Shopee stores for specific parts.

## 4. Design Direction (#jakarta-vibe)
- **Aesthetic:** Playful/Toy-like meets Rugged. High-visibility components with a "mechanical" industrial finish.
- **Typography:** Plus Jakarta Sans (Regular & Bold).
- **Color Palette:** Racing Red and Asphalt Gray.

## 5. Technical Stack
- **Frontend:** Expo (React Native) for a mobile-first app experience.
- **API:** Google Maps SDK + Places API.
- **Backend:** Supabase (Auth + PostgreSQL with PostGIS for location queries).

## 6. Success Metrics
- **Response Time:** Time from app open to navigation start.
- **Emergency Success:** % of "Bantu Gue!" requests that resulted in a call/WhatsApp to a bengkel.
- **Data Freshness:** % of shops with verified active status in the last 30 days.

## Inspiration & References

### Similar Services
- **Openbay:** Leading example of competitive bidding and binding quotes for auto repair.
- **RepairPal:** The benchmark for "Certified Reliability" and fair price estimation.
- **YourMechanic:** Best-in-class mobile service experience with upfront pricing.
- **Shop-Ware / Tekmetric:** Benchmarks for "Digital Vehicle Inspections" (DVI) using photo/video evidence.

### KURA Design Inspo
- **@kyleanthony (Tactical UI):** Inspiration for rugged, industrial components that match the "mechanical" repair vibe.

---
**Status:** 🌑 0% (Planned - Week 13 Target)
**Pipeline:** DESIGN.md ready for Stitch synchronization.
