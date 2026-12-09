import type { CSSProperties } from 'react';

import type { Bengkel } from '@/lib/db';
import { mapsHref, waHref } from '@/lib/links';

const TONES = ['merah', 'biru', 'krem-merah', 'krem-biru', 'hitam', 'kuning'] as const;

export function toneOf(id: string) {
  let sum = 0;
  for (const ch of id) sum = (sum * 31 + ch.charCodeAt(0)) % 997;
  return TONES[sum % TONES.length];
}

export default function BengkelCard({
  shop,
  index = 0,
  distanceKm = null,
  open = null,
}: {
  shop: Bengkel;
  index?: number;
  distanceKm?: number | null;
  open?: boolean | null;
}) {
  const chat = waHref(shop);
  const maps = mapsHref(shop);
  const [main, ...rest] = shop.specialization;
  const hours = shop.opens && shop.closes ? `${shop.opens}–${shop.closes}` : null;

  return (
    <article className="plate" data-tone={toneOf(shop.id)} style={{ '--i': index } as CSSProperties}>
      <h3 className="plate-name">{shop.name}</h3>
      <div className="plate-field">
        <p className="plate-main">{main ?? 'Servis umum'}</p>
        {rest.length > 0 ? <p className="plate-rest">{rest.join(' · ')}</p> : null}
        <dl className="plate-rows">
          {distanceKm !== null ? (
            <div>
              <dt>Jarak</dt>
              <dd>{`${distanceKm.toFixed(1).replace('.', ',')} km`}</dd>
            </div>
          ) : null}
          <div>
            <dt>Buka</dt>
            <dd>
              {hours ?? '–'}
              {open === null ? null : (
                <span className="plate-state" data-open={open}>
                  {open ? 'Buka sekarang' : 'Tutup'}
                </span>
              )}
            </dd>
          </div>
          {shop.is_emergency_ready ? (
            <div>
              <dt>Siaga</dt>
              <dd>Darurat</dd>
            </div>
          ) : null}
        </dl>
        <p className="plate-addr">{shop.address}</p>
      </div>
      <div className="plate-actions">
        <a
          className="plate-act"
          href={chat ?? maps}
          target="_blank"
          rel="noreferrer"
          aria-label={chat ? `Chat WhatsApp ${shop.name}` : `Cari kontak ${shop.name} di peta`}
        >
          {chat ? 'Chat WhatsApp' : 'Cari kontak'}
        </a>
        <a className="plate-act" href={maps} target="_blank" rel="noreferrer" aria-label={`Buka rute ke ${shop.name}`}>
          Rute
        </a>
      </div>
    </article>
  );
}
