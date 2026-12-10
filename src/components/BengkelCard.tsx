import type { CSSProperties } from 'react';

import type { Bengkel } from '@/lib/db';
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
  const status = statusOf(shop, open);
  const stateText = shop.is_emergency_ready && open === false ? 'Siaga, di luar jam buka' : LABEL[status];

  return (
    <article className="plate" data-status={status} style={{ '--i': Math.min(index, 11) } as CSSProperties}>
      <p className="plate-state">{stateText}</p>
      <h3 className="plate-name">{shop.name}</h3>
      <p className="plate-main">{main ?? 'Servis umum'}</p>
      {rest.length > 0 ? <p className="plate-rest">{rest.join(' · ')}</p> : null}
      <dl className="plate-rows">
        {distanceKm !== null ? (
          <div>
            <dt>Jarak</dt>
            <dd>{`${distanceKm.toFixed(1).replace('.', ',')}${NBSP}km`}</dd>
          </div>
        ) : null}
        <div>
          <dt>Jam buka</dt>
          <dd>{hours ?? '–'}</dd>
        </div>
      </dl>
      <p className="plate-addr">{shop.address}</p>
      <div className="plate-actions">
        <a
          className="act"
          href={chat ?? maps}
          target="_blank"
          rel="noreferrer"
          aria-label={chat ? `Chat WhatsApp ${shop.name}` : `Cari kontak ${shop.name} di peta`}
        >
          <span>{chat ? 'WhatsApp' : 'Cari kontak'}</span>
          <i aria-hidden="true">↗</i>
        </a>
        <a className="act" href={maps} target="_blank" rel="noreferrer" aria-label={`Buka rute ke ${shop.name}`}>
          <span>Rute</span>
          <i aria-hidden="true">↗</i>
        </a>
      </div>
    </article>
  );
}
