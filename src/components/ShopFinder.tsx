'use client';

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { Mark } from '@/components/logo';
import BengkelCard, { Action, Icon, LABEL, statusOf, type Status } from '@/components/BengkelCard';
import type { Bengkel } from '@/lib/db';
import { setClosingNews } from '@/lib/closing';
import { clockText, timingOf } from '@/lib/hours';
import { contactHref, telHref, waHref } from '@/lib/links';

type Mode = 'semua' | Status;
type Where = { lat: number; lng: number };
type Geo = 'idle' | 'asking' | 'on' | 'slow' | 'denied' | 'area';

const AREAS: { id: string; label: string; at: Where }[] = [
  { id: 'pusat', label: 'Pusat', at: { lat: -6.1805, lng: 106.8284 } },
  { id: 'selatan', label: 'Selatan', at: { lat: -6.2615, lng: 106.8106 } },
  { id: 'timur', label: 'Timur', at: { lat: -6.225, lng: 106.9004 } },
  { id: 'barat', label: 'Barat', at: { lat: -6.1683, lng: 106.7589 } },
  { id: 'utara', label: 'Utara', at: { lat: -6.1384, lng: 106.8636 } },
];

const GEO_WAIT_MS = 6000;

const MAX_QUERY = 60;

const NBSP = String.fromCharCode(160);

const MODES: { id: Mode; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'darurat', label: LABEL.darurat },
  { id: 'buka', label: LABEL.buka },
  { id: 'tutup', label: LABEL.tutup },
];

const JAKARTA_MAPS = 'https://www.google.com/maps/search/bengkel+motor+jakarta';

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

function barName(shop: Bengkel) {
  return shortName(shop).replace(/\s(Racing|Trail)$/, '');
}

function shortName(shop: Bengkel) {
  const words = shop.name.split(' ');
  const last = words[words.length - 1];
  if (words.length > 2 && shop.address.toLowerCase().includes(last.toLowerCase())) {
    return words.slice(0, -1).join(' ');
  }
  return shop.name;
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
  const [area, setArea] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const waitRef = useRef<number | null>(null);
  const askRef = useRef(0);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => {
    if (waitRef.current) window.clearTimeout(waitRef.current);
  }, []);

  function locate() {
    if (!navigator.geolocation) {
      setGeo('denied');
      setPicker(true);
      return;
    }
    const ask = ++askRef.current;
    setGeo('asking');
    if (waitRef.current) window.clearTimeout(waitRef.current);
    waitRef.current = window.setTimeout(() => {
      if (askRef.current !== ask) return;
      setGeo((now) => (now === 'asking' ? 'slow' : now));
      setPicker(true);
    }, GEO_WAIT_MS);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (askRef.current !== ask) return;
        if (waitRef.current) window.clearTimeout(waitRef.current);
        setWhere({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setArea(null);
        setGeo('on');
        setPicker(false);
      },
      () => {
        if (askRef.current !== ask) return;
        if (waitRef.current) window.clearTimeout(waitRef.current);
        setGeo('denied');
        setPicker(true);
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  function pickArea(id: string) {
    const picked = AREAS.find((item) => item.id === id);
    if (!picked) return;
    askRef.current += 1;
    if (waitRef.current) window.clearTimeout(waitRef.current);
    setWhere(picked.at);
    setArea(picked.label);
    setGeo('area');
  }

  function closePicker() {
    askRef.current += 1;
    if (waitRef.current) window.clearTimeout(waitRef.current);
    setPicker(false);
    setGeo((now) => (now === 'area' ? now : 'idle'));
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
    const closeIn = (shop: Bengkel) => (nowMs === null ? null : timingOf(shop, nowMs).closeInSec);
    list.sort((a, b) => {
      const byRank = rank(a.shop, a.open) - rank(b.shop, b.open);
      if (byRank !== 0) return byRank;
      if (statusOf(a.shop, a.open) !== 'tutup') {
        const byClose = (closeIn(b.shop) ?? -1) - (closeIn(a.shop) ?? -1);
        if (byClose !== 0) return byClose;
      }
      return where ? (a.km ?? Infinity) - (b.km ?? Infinity) : 0;
    });
    return list;
  }, [found, mode, where, nowMs]);

  const latestSiaga =
    nowMs === null
      ? null
      : shops
          .filter((shop) => shop.is_emergency_ready && isOpen(shop, nowMs) === true)
          .reduce<Bengkel | null>(
            (best, shop) =>
              best === null || (timingOf(shop, nowMs).closeInSec ?? 0) > (timingOf(best, nowMs).closeInSec ?? 0) ? shop : best,
            null,
          );
  const emergency =
    latestSiaga ??
    shops.find((shop) => shop.is_emergency_ready && isOpen(shop, nowMs) !== false) ??
    shops.find((shop) => shop.is_emergency_ready) ??
    shops[0];
  const emergencyLive = emergency ? isOpen(emergency, nowMs) !== false : false;
  const readyNow = shops.filter((shop) => shop.is_emergency_ready && isOpen(shop, nowMs) !== false).length;
  useEffect(() => {
    if (nowMs === null) return;
    const timings = shops.map((shop) => timingOf(shop, nowMs));
    const opening = timings.map((t) => (t.open === false ? t.opensInSec : null)).filter((sec): sec is number => sec !== null);
    const latest = shops.reduce<{ shop: Bengkel; sec: number } | null>((best, shop, index) => {
      const sec = timings[index].open ? timings[index].closeInSec : null;
      return sec !== null && (best === null || sec > best.sec) ? { shop, sec } : best;
    }, null);
    if (latest) setClosingNews(`terakhir tutup ${barName(latest.shop)},${NBSP}${clockText(nowMs + latest.sec * 1000)}`);
    else if (opening.length > 0) setClosingNews(`buka lagi ${clockText(nowMs + Math.min(...opening) * 1000)}`);
    else setClosingNews('');
    return () => setClosingNews('');
  }, [shops, nowMs]);

  const active = MODES.find((item) => item.id === mode);
  const activeLabel = active?.label.toLowerCase() ?? '';
  const shown = query.trim();
  const others = counts.semua ?? 0;
  const openRows = nowMs === null ? null : rows.filter((row) => row.open === true).length;
  const lastOpen = rows.reduce((at, row, index) => (statusOf(row.shop, row.open) === 'tutup' ? at : index), -1);
  const fill2 = (2 - ((lastOpen + 1) % 2)) % 2;
  const fill3 = (3 - ((lastOpen + 1) % 3)) % 3;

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
          <picture className="hero-art">
            <img
              src="/workbench-1050.webp"
              srcSet="/workbench-525.webp 525w, /workbench-1050.webp 1050w"
              sizes="(min-width: 1024px) 40vw, 62vw"
              width={1050}
              height={780}
              alt="Mesin motor di atas meja bengkel, dengan kunci pas, busi, dan kotak perkakas merah yang terbuka."
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <h1 id="hero-title" className="mega">
            <span>Motor</span>
            <span>mogok?</span>
          </h1>
          <p className="lead">Bengkel siaga darurat dan jam bukanya, satu ketukan ke WhatsApp.</p>
          {emergency ? (
            <div className="sos-wrap">
              <div className="sos-row">
                <Action
                  className="act act-sos"
                  href={contactHref(emergency)}
                  kind={waHref(emergency) ? 'chat' : 'out'}
                  live={emergencyLive}
                  label={waHref(emergency) ? `Chat ${shortName(emergency)}` : `Cari ${shortName(emergency)} di peta`}
                  aria={
                    waHref(emergency)
                      ? `Chat ${shortName(emergency)}, bengkel siaga darurat`
                      : `Cari ${shortName(emergency)} di peta, bengkel siaga darurat`
                  }
                >
                  <b className="sos-badge" aria-hidden="true">
                    Siaga darurat
                  </b>
                </Action>
                {telHref(emergency) ? (
                  <a className="act-call" href={telHref(emergency) ?? undefined} aria-label={`Telepon ${emergency.name}`}>
                    <Icon kind="call" />
                    <span>Telepon</span>
                  </a>
                ) : null}
              </div>
              <p className="sos-note" data-live={String(emergencyLive)}>
                {emergencyLive
                  ? `${readyNow} bengkel siaga sedang buka${
                      emergency.closes
                        ? emergency === latestSiaga && readyNow > 1
                          ? `. ${shortName(emergency)} buka paling lama, sampai${NBSP}${emergency.closes}`
                          : `, ${shortName(emergency)} sampai${NBSP}${emergency.closes}`
                        : ''
                    }`
                  : 'Di luar jam buka, chat tetap terkirim dan dibalas saat buka.'}
              </p>
            </div>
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
                : geo === 'area'
                  ? `Diurutkan dari Jakarta ${area}. Ketuk untuk pakai lokasi`
                  : 'Urutkan dari lokasi saya'}
          </button>
          {picker && (geo === 'slow' || geo === 'denied' || geo === 'area') ? (
            <div className="areas" data-state={geo}>
              <div className="areas-head">
                <p className="areas-note" role="status">
                  {geo === 'area'
                    ? `Area dipilih: Jakarta ${area}`
                    : geo === 'slow'
                      ? 'Lokasi belum terbaca. Pilih area terdekat dulu:'
                      : 'Lokasi tidak bisa dibaca. Pilih area terdekat:'}
                </p>
                <button type="button" className="areas-close" onClick={closePicker} aria-label="Tutup pilihan area">
                  <span aria-hidden="true">×</span>
                </button>
              </div>
              <div className="areas-row" role="group" aria-label="Area Jakarta">
                {AREAS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="area"
                    aria-pressed={area === item.label}
                    onClick={() => pickArea(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <div className="tabs-top">
            <p className="tabs-cap" id="tabs-cap">
              Saring daftar
            </p>
            <span className="finder-found" role="status">
              {q ? `${found.length}${NBSP}bengkel ditemukan` : ''}
            </span>
          </div>
          <div className="tabs" role="group" aria-labelledby="tabs-cap">
            {MODES.map((item) => {
              const count = counts[item.id];
              const same = item.id === 'buka' && count !== null && count === counts.semua && count > 0 && mode !== item.id;
              const zero = item.id !== 'semua' && count === 0 && mode !== item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="tab"
                  data-status={item.id}
                  aria-pressed={mode === item.id}
                  disabled={zero || same}
                  onClick={() => setMode(item.id)}
                >
                  <span className="tab-count">{count ?? '–'}</span>
                  <span className="tab-label">{same ? 'Semua buka' : item.label}</span>
                </button>
              );
            })}
          </div>
          {aside}
        </div>
      </section>

      <section id="daftar" className="listing" aria-label="Daftar bengkel">
        <div className="list-head">
          <h2>
            {q
              ? mode === 'semua'
                ? `Hasil untuk “${shown}”`
                : `Bengkel ${activeLabel} untuk “${shown}”`
              : mode === 'semua'
                ? 'Bengkel motor di Jakarta, siaga darurat paling atas'
                : `Bengkel ${activeLabel}`}
          </h2>
          <span className="section-count" role="status">
            {rows.length}&nbsp;bengkel
          </span>
          {openRows !== null && rows.length > 0 ? (
            <span className="list-open">
              <i className="open-mark" data-open="true" aria-hidden="true" />
              {openRows}&nbsp;bengkel buka sekarang
            </span>
          ) : null}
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
                  {index === lastOpen && (fill2 > 0 || fill3 > 0) ? (
                    <div className="wall-end" data-fill2={fill2} data-fill3={fill3}>
                      <Mark className="wall-end-mark" />
                      <p>Belum ketemu yang pas?</p>
                      <span>Bengkel lain di sekitar Jakarta ada di peta.</span>
                      <a className="act act-ink" href={JAKARTA_MAPS} target="_blank" rel="noreferrer">
                        <i aria-hidden="true">↗</i>
                        <span>Buka peta bengkel</span>
                      </a>
                    </div>
                  ) : null}
                </Fragment>
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <Mark className="empty-mark" />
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
