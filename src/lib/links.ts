import type { Bengkel } from './db';

export function waHref(shop: Bengkel) {
  if (!shop.contact_wa) return null;
  return `https://wa.me/${shop.contact_wa.replace(/\D/g, '')}`;
}

export function telHref(shop: Bengkel) {
  if (!shop.contact_wa) return null;
  return `tel:+${shop.contact_wa.replace(/\D/g, '')}`;
}

export function mapsHref(shop: Bengkel) {
  return `https://www.google.com/maps/search/${encodeURIComponent(`${shop.name} ${shop.address}`)}`;
}

export function routeHref(shop: Bengkel, from?: { lat: number; lng: number } | null) {
  const destination =
    shop.lat != null && shop.lng != null ? `${shop.lat},${shop.lng}` : `${shop.name} ${shop.address}`;
  const query = new URLSearchParams({ api: '1', destination, travelmode: 'two-wheeler' });
  if (from) query.set('origin', `${from.lat},${from.lng}`);
  return `https://www.google.com/maps/dir/?${query.toString()}`;
}

export function contactHref(shop: Bengkel) {
  return waHref(shop) ?? mapsHref(shop);
}
