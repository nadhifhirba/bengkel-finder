import type { CSSProperties } from 'react';

import type { Bengkel } from '@/lib/db';
import { mapsHref, waHref } from '@/lib/links';

export default function BengkelCard({
  shop,
  index = 0,
  featured = false,
}: {
  shop: Bengkel;
  index?: number;
  featured?: boolean;
}) {
  const chat = waHref(shop);
  const maps = mapsHref(shop);

  return (
    <article
      className={featured ? 'plate plate--red' : shop.is_emergency_ready ? 'plate plate--darurat' : 'plate'}
      style={{ '--i': index } as CSSProperties}
    >
      <div className="plate-band">
        <span>{shop.is_emergency_ready ? 'Jaga darurat' : 'Servis reguler'}</span>
      </div>
      <div className="plate-body">
        <h3 className="plate-name">{shop.name}</h3>
        <p className="plate-addr">{shop.address}</p>
        <p className="plate-tags">{shop.specialization.join(', ')}</p>
        {featured ? (
          <p className="plate-note" data-fill="jarak">
            Jarak belum diukur
          </p>
        ) : null}
      </div>
      {featured ? null : (
        <div className={chat ? 'plate-actions' : 'plate-actions plate-actions-single'}>
          <a
            className="plate-act"
            href={chat ?? maps}
            target="_blank"
            rel="noreferrer"
            aria-label={chat ? `Chat WhatsApp ${shop.name}` : `Buka ${shop.name} di peta`}
          >
            {chat ? 'Chat WhatsApp' : 'Buka peta'}
          </a>
          {chat ? (
            <a
              className="plate-act"
              href={maps}
              target="_blank"
              rel="noreferrer"
              aria-label={`Buka rute ke ${shop.name}`}
            >
              Rute
            </a>
          ) : null}
        </div>
      )}
    </article>
  );
}
