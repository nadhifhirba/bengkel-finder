'use client';

import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';

import BengkelCard, { Action, LABEL, statusOf, type Status } from '@/components/BengkelCard';
import type { Bengkel } from '@/lib/db';
import { timingOf } from '@/lib/hours';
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

function isOpen(shop: Bengkel, nowMs: number | null) {
  return nowMs === null ? null : timingOf(shop, nowMs).open;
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

function searchable(shop: Bengkel) {
  return [shop.name, shop.address, ...shop.specialization].join(' ').toLowerCase();
}

export default function ShopFinder({
  shops,
  aside,
  after,
  serverNow,
}: {
  shops: Bengkel[];
  aside?: ReactNode;
  after?: ReactNode;
  serverNow?: number;
}) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>('semua');
  const [where, setWhere] = useState<Where | null>(null);
  const [geo, setGeo] = useState<Geo>('idle');
  const [nowMs, setNowMs] = useState<number | null>(serverNow ?? null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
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
        open: isOpen(shop, nowMs),
      })),
    [shops, where, nowMs],
  );

  const problem = queryProblem(query);
  const q = problem ? '' : query.trim().toLowerCase();

  const found = useMemo(() => (q ? all.filter(({ shop }) => searchable(shop).includes(q)) : all), [all, q]);

  const counts = useMemo(() => {
    const tally: Record<Mode, number | null> = { semua: found.length, darurat: 0, buka: 0, tutup: 0 };
    for (const { shop, open } of found) {
      if (matches('darurat', shop, open)) tally.darurat = (tally.darurat ?? 0) + 1;
      if (matches('buka', shop, open)) tally.buka = (tally.buka ?? 0) + 1;
      if (matches('tutup', shop, open)) tally.tutup = (tally.tutup ?? 0) + 1;
    }
    if (nowMs === null) {
      tally.buka = null;
      tally.tutup = null;
    }
    return tally;
  }, [found, nowMs]);

  const rows = useMemo(() => {
    const list = found.filter(({ shop, open }) => matches(mode, shop, open));
    list.sort((a, b) => {
      const byRank = rank(a.shop, a.open) - rank(b.shop, b.open);
      if (byRank !== 0) return byRank;
      return where ? (a.km ?? Infinity) - (b.km ?? Infinity) : 0;
    });
    return list;
  }, [found, mode, where]);

  const emergency =
    shops.find((shop) => shop.is_emergency_ready && isOpen(shop, nowMs) !== false) ??
    shops.find((shop) => shop.is_emergency_ready) ??
    shops[0];
  const active = MODES.find((item) => item.id === mode);
  const activeLabel = active?.label.toLowerCase() ?? '';
  const shown = query.trim();
  const others = counts.semua ?? 0;

  let empty: { title: string; text: string; button: string; reset: () => void };
  if (q && mode === 'semua') {
    empty = {
      title: `Tidak ada bengkel untuk “${shown}”`,
      text: 'Coba nama area atau jenis servis lain, misalnya Kemang atau ban.',
      button: 'Hapus pencarian',
      reset: () => setQuery(''),
    };
  } else if (q && others > 0) {
    empty = {
      title: `Tidak ada bengkel ${activeLabel} untuk “${shown}”`,
      text: `Ada ${others} bengkel lain yang cocok dengan “${shown}”.`,
      button: 'Lihat di Semua',
      reset: () => setMode('semua'),
    };
  } else if (q) {
    empty = {
      title: `Tidak ada bengkel untuk “${shown}”`,
      text: 'Kata kunci ini tidak cocok dengan bengkel mana pun di daftar.',
      button: 'Hapus pencarian',
      reset: () => {
        setQuery('');
        setMode('semua');
      },
    };
  } else {
    empty = {
      title: `Belum ada bengkel ${activeLabel} saat ini`,
      text: `Semua ${counts.semua ?? 0} bengkel ada di daftar lengkap.`,
      button: 'Lihat semua bengkel',
      reset: () => setMode('semua'),
    };
  }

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
          <p className="tabs-cap" id="tabs-cap">
            Saring daftar
          </p>
          <div className="tabs" role="group" aria-labelledby="tabs-cap">
            {MODES.map((item) => {
              const count = counts[item.id];
              const none = item.id !== 'semua' && count === 0 && mode !== item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="tab"
                  data-status={item.id}
                  aria-pressed={mode === item.id}
                  disabled={none}
                  onClick={() => setMode(item.id)}
                >
                  <span className="tab-count">{count ?? '–'}</span>
                  <span className="tab-label">{item.label}</span>
                  <span className="tab-hint">{none ? 'belum ada saat ini' : item.hint}</span>
                </button>
              );
            })}
          </div>
          {aside}
        </div>
      </section>

      <section id="daftar" className="listing" aria-label="Daftar bengkel">
        <div className="list-head">
          <h2>{mode === 'semua' ? 'Bengkel motor di Jakarta, siaga darurat paling atas' : `Bengkel ${activeLabel}`}</h2>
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
                  <BengkelCard shop={shop} index={index} distanceKm={km} open={open} nowMs={nowMs} />
                </Fragment>
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <p>{empty.title}</p>
            <span>{empty.text}</span>
            <button type="button" className="act act-ink" onClick={empty.reset}>
              <span>{empty.button}</span>
            </button>
          </div>
        )}
      </section>
      {after}
    </>
  );
}
