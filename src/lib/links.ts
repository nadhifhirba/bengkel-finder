import type { Bengkel } from './db';

export function waHref(shop: Bengkel) {
  if (!shop.contact_wa) return null;
  return `https://wa.me/${shop.contact_wa.replace(/\D/g, '')}`;
}

export function mapsHref(shop: Bengkel) {
  return `https://www.google.com/maps/search/${encodeURIComponent(`${shop.name} ${shop.address}`)}`;
}

export function contactHref(shop: Bengkel) {
  return waHref(shop) ?? mapsHref(shop);
}
