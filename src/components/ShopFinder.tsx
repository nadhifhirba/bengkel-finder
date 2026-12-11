'use client';

import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';

import BengkelCard, { Action, LABEL, statusOf, type Status } from '@/components/BengkelCard';
import type { Bengkel } from '@/lib/db';
import { contactHref, waHref } from '@/lib/links';

type Mode = 'semua' | Status;
type Where = { lat: number; lng: number };
type Geo = 'idle' | 'asking' | 'on' | 'denied';

const MAX_QUERY = 60;

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'semua', label: 'Semua', hint: 'seluruh daftar' },
  { id: 'darurat', label: LABEL.darurat, hint: 'bisa dihubungi darurat' },
  { id: 'buka', label: LABEL.buka, hint: 'sedang buka' },
  { id: 'tutup', label: LABEL.tutup, hint: 'buka lagi nanti' },
];

function matches(mode: Mode, shop: Bengkel, open: boolean | null) {
  if (mode === 'semua') return true;
  if (mode === 'darurat') return shop.is_emergency_ready;
  return mode === 'buka' ? open !== false : open === false;
}

function rank(shop: Bengkel, open: boolean | null) {
  const status = statusOf(shop, open);
  return status === 'darurat' ? 0 : status === 'buka' ? 1 : 2;
}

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

function queryProblem(raw: string) {
  const q = raw.trim();
  if (raw.length > MAX_QUERY) return `Terlalu panjang, paling banyak ${MAX_QUERY} huruf.`;
  if (q.length === 1) return 'Ketik minimal 2 huruf supaya pencarian jalan.';
  if (q.length > 1 && !/[\p{L}\p{N}]/u.test(q)) return 'Pakai huruf atau angka, misalnya Kemang atau ban.';
  return null;
}

export default function ShopFinder({ shops, aside, serverNow }: { shops: Bengkel[]; aside?: ReactNode; serverNow?: number }) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>('semua');
  const [where, setWhere] = useState<Where | null>(null);
  const [geo, setGeo] = useState<Geo>('idle');
  const [nowMin, setNowMin] = useState<number | null>(serverNow ? wibMinutes(new Date(serverNow)) : null);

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
      if (matches('darurat', shop, open)) tally.darurat = (tally.darurat ?? 0) + 1;
      if (matches('buka', shop, open)) tally.buka = (tally.buka ?? 0) + 1;
      if (matches('tutup', shop, open)) tally.tutup = (tally.tutup ?? 0) + 1;
    }
    if (nowMin === null) {
      tally.buka = null;
      tally.tutup = null;
    }
    return tally;
  }, [all, nowMin]);

  const problem = queryProblem(query);

  const rows = useMemo(() => {
    const q = problem ? '' : query.trim().toLowerCase();
    const list = all.filter(({ shop, open }) => {
      if (!matches(mode, shop, open)) return false;
      if (!q) return true;
      return [shop.name, shop.address, ...shop.specialization].join(' ').toLowerCase().includes(q);
    });
    list.sort((a, b) => {
      const byRank = rank(a.shop, a.open) - rank(b.shop, b.open);
      if (byRank !== 0) return byRank;
      return where ? (a.km ?? Infinity) - (b.km ?? Infinity) : 0;
    });
    return list;
  }, [all, query, mode, where, problem]);

  const emergency =
    shops.find((shop) => shop.is_emergency_ready && isOpen(shop, nowMin) !== false) ??
    shops.find((shop) => shop.is_emergency_ready) ??
    shops[0];
  const active = MODES.find((item) => item.id === mode);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-main">
          <h1 id="hero-title" className="mega">
            <span>Motor</span>
            <span>mogok?</span>
          </h1>
          <p className="lead">Bengkel siaga darurat dan jam bukanya, satu ketukan ke WhatsApp.</p>
          {emergency ? (
            <Action
              className="act act-sos"
              href={contactHref(emergency)}
              kind={waHref(emergency) ? 'chat' : 'out'}
              label={waHref(emergency) ? `Chat ${emergency.name}, siaga darurat` : `Cari ${emergency.name} di peta`}
            />
          ) : null}
        </div>

        <div className="finder" role="search">
          <label htmlFor="cari">Cari nama, area, atau jenis servis</label>
          <input
            id="cari"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Kemang, ban, Vespa"
            autoComplete="off"
            aria-invalid={problem ? true : undefined}
            aria-describedby="cari-note"
          />
          <p id="cari-note" className="finder-note" data-bad={problem ? 'true' : 'false'} role="status">
            {problem}
          </p>
          <button type="button" className="locate" onClick={locate} disabled={geo === 'asking'} aria-live="polite">
            {geo === 'asking'
              ? 'Menunggu izin lokasi…'
              : geo === 'on'
                ? 'Diurutkan dari yang terdekat. Ketuk untuk ukur ulang'
                : 'Urutkan dari lokasi saya'}
          </button>
          {geo === 'denied' ? (
            <p className="finder-note" data-bad="true" role="status">
              Lokasi tidak bisa dibaca. Izinkan akses lokasi di browser, lalu coba lagi.
            </p>
          ) : null}
          {aside}
        </div>
      </section>

      <p className="tabs-cap" id="tabs-cap">
        Ketuk satu kotak untuk menyaring daftar
      </p>
      <div className="tabs" role="group" aria-labelledby="tabs-cap">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            className="tab"
            data-status={item.id}
            aria-pressed={mode === item.id}
            onClick={() => setMode(item.id)}
          >
            <span className="tab-count">{counts[item.id] ?? '–'}</span>
            <span className="tab-label">{item.label}</span>
            <span className="tab-hint">{item.hint}</span>
          </button>
        ))}
      </div>

      <section id="daftar" className="listing" aria-label="Daftar bengkel">
        <div className="list-head">
          <h2>{mode === 'semua' ? 'Bengkel di Jakarta, siaga darurat paling atas' : `Bengkel ${active?.label.toLowerCase()}`}</h2>
          <span className="section-count" role="status">
            {rows.length}&nbsp;bengkel
          </span>
        </div>

        {rows.length > 0 ? (
          <div className="wall">
            {rows.map(({ shop, km, open }, index) => {
              const prev = rows[index - 1];
              const firstClosed =
                statusOf(shop, open) === 'tutup' && index > 0 && statusOf(prev.shop, prev.open) !== 'tutup';
              return (
                <Fragment key={shop.id}>
                  {firstClosed ? <p className="wall-sep">Tutup sekarang</p> : null}
                  <BengkelCard shop={shop} index={index} distanceKm={km} open={open} nowMin={nowMin} />
                </Fragment>
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <p>Tidak ada bengkel yang cocok</p>
            <span>Coba kata kunci lain, atau ganti filter ke Semua.</span>
            <button
              type="button"
              className="act act-ink"
              onClick={() => {
                setQuery('');
                setMode('semua');
              }}
            >
              <span>Lihat semua bengkel</span>
            </button>
          </div>
        )}
      </section>
    </>
  );
}
