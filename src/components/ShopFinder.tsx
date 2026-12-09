'use client';

import { useEffect, useMemo, useState } from 'react';

import BengkelCard from '@/components/BengkelCard';
import type { Bengkel } from '@/lib/db';
import { contactHref, waHref } from '@/lib/links';

type Mode = 'semua' | 'darurat' | 'buka';
type Where = { lat: number; lng: number };
type Geo = 'idle' | 'asking' | 'on' | 'denied';

const MODES: { id: Mode; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'darurat', label: 'Siaga darurat' },
  { id: 'buka', label: 'Buka sekarang' },
];

function minutes(clock: string | null | undefined) {
  if (!clock) return null;
  const [h, m] = clock.split('.').map(Number);
  return h * 60 + (m || 0);
}

function wibMinutes(now: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === 'hour')?.value);
  const m = Number(parts.find((p) => p.type === 'minute')?.value);
  return h * 60 + m;
}

function isOpen(shop: Bengkel, nowMin: number | null) {
  if (nowMin === null) return null;
  const from = minutes(shop.opens);
  const to = minutes(shop.closes);
  if (from === null || to === null) return null;
  return nowMin >= from && nowMin < to;
}

function distance(from: Where, shop: Bengkel) {
  if (shop.lat == null || shop.lng == null) return null;
  const rad = Math.PI / 180;
  const dLat = (shop.lat - from.lat) * rad;
  const dLng = (shop.lng - from.lng) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(from.lat * rad) * Math.cos(shop.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

export default function ShopFinder({ shops }: { shops: Bengkel[] }) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>('semua');
  const [where, setWhere] = useState<Where | null>(null);
  const [geo, setGeo] = useState<Geo>('idle');
  const [nowMin, setNowMin] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMin(wibMinutes(new Date()));
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  function locate() {
    if (!navigator.geolocation) {
      setGeo('denied');
      return;
    }
    setGeo('asking');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setWhere({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeo('on');
      },
      () => setGeo('denied'),
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = shops
      .map((shop) => ({
        shop,
        km: where ? distance(where, shop) : null,
        open: isOpen(shop, nowMin),
      }))
      .filter(({ shop, open }) => {
        if (mode === 'darurat' && !shop.is_emergency_ready) return false;
        if (mode === 'buka' && open !== true) return false;
        if (!q) return true;
        return [shop.name, shop.address, ...shop.specialization].join(' ').toLowerCase().includes(q);
      });
    if (where) {
      list.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
    }
    return list;
  }, [shops, query, mode, where, nowMin]);

  const emergency = shops.find((shop) => shop.is_emergency_ready) ?? shops[0];

  return (
    <>
      <div className="finder" role="search">
        <div className="finder-field">
          <label htmlFor="cari">Cari nama, area, atau jenis servis</label>
          <input
            id="cari"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Kemang, ban tubeless, Vespa"
            autoComplete="off"
          />
        </div>
        <div className="finder-modes" role="group" aria-label="Saring bengkel">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="mode"
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button type="button" className="locate" onClick={locate} disabled={geo === 'asking'} aria-live="polite">
          {geo === 'asking'
            ? 'Mencari lokasimu'
            : geo === 'on'
              ? 'Jarak dari lokasimu aktif'
              : 'Aktifkan lokasi untuk lihat jarak'}
        </button>
        {geo === 'denied' ? (
          <p className="finder-note" role="status">
            Lokasi tidak bisa dibaca. Izinkan akses lokasi di browser, lalu coba lagi.
          </p>
        ) : null}
        {emergency ? (
          <a className="btn" href={contactHref(emergency)} target="_blank" rel="noreferrer">
            {waHref(emergency) ? 'Chat bengkel siaga darurat' : 'Buka peta bengkel siaga darurat'}
          </a>
        ) : null}
      </div>

      <div className="list-head">
        <h2>{mode === 'darurat' ? 'Siaga darurat' : mode === 'buka' ? 'Buka sekarang' : 'Siaga darurat dulu, lalu urut nama'}</h2>
        <span className="section-count" role="status">
          {rows.length} bengkel
        </span>
      </div>

      {rows.length > 0 ? (
        <div className="plates">
          {rows.map(({ shop, km, open }, index) => (
            <BengkelCard key={shop.id} shop={shop} index={index} distanceKm={km} open={open} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p>Tidak ada bengkel yang cocok</p>
          <span>Coba kata kunci lain, atau ganti saringan ke Semua.</span>
          <button
            type="button"
            className="link-line"
            onClick={() => {
              setQuery('');
              setMode('semua');
            }}
          >
            Tampilkan semua bengkel
          </button>
        </div>
      )}
    </>
  );
}
