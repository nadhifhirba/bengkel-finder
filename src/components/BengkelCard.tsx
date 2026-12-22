import type { CSSProperties, ReactNode } from 'react';

import type { Bengkel } from '@/lib/db';
import { timingOf } from '@/lib/hours';
import { mapsHref, waHref } from '@/lib/links';

const NBSP = String.fromCharCode(160);

export type Status = 'darurat' | 'buka' | 'tutup';

export function statusOf(shop: Bengkel, open: boolean | null): Status {
  if (shop.is_emergency_ready) return 'darurat';
  return open === false ? 'tutup' : 'buka';
}

export const LABEL: Record<Status, string> = {
  darurat: 'Siaga darurat',
  buka: 'Buka sekarang',
  tutup: 'Sudah tutup',
};

function nextOpen(shop: Bengkel, nowMs: number | null) {
  if (!shop.opens) return null;
  const today = nowMs !== null && timingOf(shop, nowMs).opensToday;
  return `buka ${today ? 'hari ini' : 'besok'}${NBSP}${shop.opens}`;
}

function hoursLine(shop: Bengkel, open: boolean | null, nowMs: number | null, status: Status) {
  if (!shop.opens || !shop.closes) return 'Jam buka belum diketahui';
  if (open === true) return `Buka sampai${NBSP}${shop.closes}`;
  if (status === 'tutup') return `Jam buka ${shop.opens}–${shop.closes}`;
  if (open === false) {
    const today = nowMs !== null && timingOf(shop, nowMs).opensToday;
    return today ? `Buka lagi hari ini${NBSP}${shop.opens}` : `Buka lagi besok${NBSP}${shop.opens}`;
  }
  return `${shop.opens}–${shop.closes}`;
}

type IconKind = 'chat' | 'route' | 'out' | 'call';

const PATHS: Record<IconKind, string> = {
  chat: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  route: 'M6 20V4m0 0 12 5-12 5',
  out: 'M7 17 17 7M9 7h8v8',
  call: 'M6 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z',
};

export function Icon({ kind }: { kind: IconKind }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={PATHS[kind]} />
    </svg>
  );
}

export function Action({
  href,
  label,
  aria,
  kind,
  className = 'act',
  live,
  children,
}: {
  href: string;
  label: string;
  aria?: string;
  kind: IconKind;
  className?: string;
  live?: boolean;
  children?: ReactNode;
}) {
  return (
    <a
      className={className}
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noreferrer' : undefined}
      aria-label={aria}
      data-live={live === undefined ? undefined : String(live)}
    >
      <i aria-hidden="true">
        <Icon kind={kind} />
      </i>
      <span>{label}</span>
      {children}
    </a>
  );
}

export default function BengkelCard({
  shop,
  index = 0,
  distanceKm = null,
  open = null,
  nowMs = null,
}: {
  shop: Bengkel;
  index?: number;
  distanceKm?: number | null;
  open?: boolean | null;
  nowMs?: number | null;
}) {
  const chat = waHref(shop);
  const maps = mapsHref(shop);
  const [main, ...rest] = shop.specialization;
  const status = statusOf(shop, open);
  const next = status === 'tutup' ? nextOpen(shop, nowMs) : null;
  const stateText =
    shop.is_emergency_ready && open === false
      ? 'Siaga, di luar jam buka'
      : next
        ? `B${next.slice(1)}`
        : LABEL[status];
  const dist = distanceKm !== null ? `${distanceKm.toFixed(1).replace('.', ',')}${NBSP}km` : null;

  return (
    <article className="plate" data-status={status} style={{ '--i': Math.min(index, 11) } as CSSProperties}>
      <div className="plate-head">
        <h3 className="plate-name">{shop.name}</h3>
        {status === 'buka' && open === true ? null : <p className="plate-state">{stateText}</p>}
      </div>
      <p className="plate-main">
        {main ?? 'Servis umum'}
        {rest.length > 0 ? <span className="plate-rest">{` · ${rest.join(' · ')}`}</span> : null}
      </p>
      <p className="plate-hours">
        <strong>
          {open === null ? null : <i className="open-mark" data-open={String(open)} aria-hidden="true" />}
          {hoursLine(shop, open, nowMs, status)}
        </strong>
        {dist ? <span className="plate-dist">{dist}</span> : null}
      </p>
      <p className="plate-addr">{shop.address}</p>
      <div className="plate-actions">
        {chat ? (
          <Action
            className="act act-ink"
            href={chat}
            kind="chat"
            label={next ? `Chat, ${next}` : `Chat${NBSP}WhatsApp`}
            aria={next ? `Chat WhatsApp ${shop.name}, ${next}` : `Chat WhatsApp ${shop.name}`}
          />
        ) : (
          <Action
            className="act act-ink"
            href={maps}
            kind="out"
            label="Cari di peta"
            aria={`Cari kontak ${shop.name} di peta`}
          />
        )}
        {chat ? (
          <a className="route" href={maps} target="_blank" rel="noreferrer" aria-label={`Buka rute ke ${shop.name}`}>
            <Icon kind="route" />
            <span>Petunjuk arah</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
