'use client';

import { useEffect, useMemo, useState } from 'react';

import BengkelCard, { statusOf } from '@/components/BengkelCard';
import type { Bengkel } from '@/lib/db';
import { contactHref, waHref } from '@/lib/links';

type Mode = 'semua' | 'darurat' | 'buka' | 'tutup';
type Where = { lat: number; lng: number };
type Geo = 'idle' | 'asking' | 'on' | 'denied';

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'semua', label: 'Semua', hint: 'semua papan' },
  { id: 'darurat', label: 'Darurat', hint: 'siaga darurat' },
  { id: 'buka', label: 'Buka', hint: 'buka sekarang' },
  { id: 'tutup', label: 'Tutup', hint: 'sudah tutup' },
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

  const all = useMemo(
    () =>
      shops.map((shop) => ({
        shop,
        km: where ? distance(where, shop) : null,
        open: isOpen(shop, nowMin),
      })),
    [shops, where, nowMin],
  );

  const counts = useMemo(() => {
    const tally: Record<Mode, number | null> = { semua: all.length, darurat: 0, buka: 0, tutup: 0 };
    for (const { shop, open } of all) {
      const status = statusOf(shop, open);
      tally[status] = (tally[status] ?? 0) + 1;
    }
    if (nowMin === null) {
      tally.buka = null;
      tally.tutup = null;
    }
    return tally;
  }, [all, nowMin]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter(({ shop, open }) => {
      if (mode !== 'semua' && statusOf(shop, open) !== mode) return false;
      if (!q) return true;
      return [shop.name, shop.address, ...shop.specialization].join(' ').toLowerCase().includes(q);
    });
    if (where) {
      list.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
    }
    return list;
  }, [all, query, mode, where]);

  const emergency = shops.find((shop) => shop.is_emergency_ready) ?? shops[0];
  const active = MODES.find((item) => item.id === mode);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            Motor mogok? Cari papan yang menyala.
          </h1>
          {emergency ? (
            <a className="btn btn-sos" href={contactHref(emergency)} target="_blank" rel="noreferrer">
              {waHref(emergency) ? 'Chat bengkel siaga darurat' : 'Peta bengkel siaga darurat'}
            </a>
          ) : null}
          <div className="finder" role="search">
            <label htmlFor="cari">Cari nama, area, atau jenis servis</label>
            <input
              id="cari"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Kemang, ban tubeless, Vespa"
              autoComplete="off"
            />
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
          </div>
        </div>

        <div className="legend" role="group" aria-label="Saring bengkel menurut warna papan">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="swatch"
              data-status={item.id}
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
            >
              <span className="swatch-count">{counts[item.id] ?? '–'}</span>
              <span className="swatch-label">{item.label}</span>
              <span className="swatch-hint">{item.hint}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="daftar" className="listing" aria-label="Daftar bengkel">
        <div className="list-head">
          <h2>{mode === 'semua' ? 'Dinding papan, siaga darurat paling atas' : `Papan ${active?.hint}`}</h2>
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
            <p>Tidak ada papan yang cocok</p>
            <span>Coba kata kunci lain, atau ganti warna ke Semua.</span>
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
      </section>
    </>
  );
}
